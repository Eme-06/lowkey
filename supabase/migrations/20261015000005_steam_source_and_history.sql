-- LowKey · Fase 6: fuente automática de Steam e historial de precios público.
--
-- 1) Registra la fuente `steam-store` (precios de la tienda de EE. UU. leídos de la propia API de la tienda de Steam).
--    Nace APAGADA, como todas: se enciende con `update source_configs set enabled = true where id = 'steam-store'`
--    después de desplegar la Edge Function con el adaptador (functions/_shared/steam.ts).
-- 2) Abre en SOLO LECTURA el historial de precios (`price_history`) para que la web dibuje el gráfico y el mínimo registrado.
--    Sigue sin existir ninguna política de insert, update ni delete: escribir solo es posible con service_role.

-- La tienda ya existe en el proyecto en la nube (la crea la semilla); aquí se asegura para bases nuevas, con los mismos valores.
insert into public.stores (id, name, letter, color, url, category, enabled) values
  ('steam', 'Steam', 'S', '#2563eb', 'https://store.steampowered.com/', 'oficial', true)
on conflict (id) do nothing;

insert into public.source_configs (id, store_id, kind, enabled, interval_minutes, stale_after_minutes, notes) values
  ('steam-store', 'steam', 'api', false, 60, 240,
   'Tienda de Steam (EE. UU., USD) vía store.steampowered.com/api/appdetails. Endpoint público no documentado: límite de ~200 peticiones cada 5 min. No publica la fecha de fin de la oferta.')
on conflict (id) do nothing;

-- ---------------------------------------------------------------- historial público (solo lectura)
-- Solo cambios con precio y de tiendas activas; sin identificadores internos (id).
create policy price_history_public_read on public.price_history
  for select to anon, authenticated
  using (price_cents is not null and exists (select 1 from public.stores s where s.id = store_id and s.enabled));

grant select (game_slug, store_id, region, currency, price_cents, old_price_cents, recorded_at)
  on public.price_history to anon, authenticated;

-- Mínimo registrado por juego, país y moneda (en todas las tiendas activas) y desde cuándo se vigila.
-- `low_at` es la última vez que el precio bajó a ese mínimo. `high_cents` es el máximo registrado: si es igual al mínimo,
-- el precio nunca ha cambiado y "mínimo" no significa nada todavía. Con security_invoker se aplican las políticas de quien consulta.
create view public.price_lows with (security_invoker = true) as
select distinct on (game_slug, region, currency)
  game_slug, region, currency, store_id,
  price_cents as low_cents,
  recorded_at as low_at,
  max(price_cents) over (partition by game_slug, region, currency) as high_cents,
  min(recorded_at) over (partition by game_slug, region, currency) as tracked_since
from public.price_history
where price_cents is not null
order by game_slug, region, currency, price_cents asc, recorded_at desc;

grant select on public.price_lows to anon, authenticated;

-- LowKey · seguridad (Fase 2).
-- Regla de oro: el navegador solo LEE lo imprescindible. Nadie escribe con la clave pública (anon);
-- toda escritura la hace la Edge Function con la clave de servicio (service_role), que nunca llega al frontend.

alter table public.stores         enable row level security;
alter table public.games          enable row level security;
alter table public.source_configs enable row level security;
alter table public.offers_current enable row level security;
alter table public.sync_runs      enable row level security;
alter table public.price_history  enable row level security;

-- Vista pública de ofertas: sin la fuente interna, con la marca de "no verificada".
-- security_invoker: se aplican las políticas de quien consulta (anon), no las del dueño de la vista.
create view public.offers_public with (security_invoker = true) as
select
  game_slug, store_id, region, currency,
  price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, url, affiliate_url,
  (now() > stale_after) as is_stale
from public.offers_current;

-- ---------------------------------------------------------------- permisos
-- Se parte de cero: ni anon ni authenticated heredan permisos por defecto en tablas, secuencias ni funciones.
revoke all on all tables    in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on function public.set_updated_at(), public.record_price_change() from public, anon, authenticated;
alter default privileges in schema public revoke all on tables    from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke all on functions from public, anon, authenticated;

-- Solo lectura, y de columnas concretas en ofertas (sin source_id ni marcas internas).
grant select on public.games, public.stores to anon, authenticated;
grant select (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, url, affiliate_url
) on public.offers_current to anon, authenticated;
grant select on public.offers_public to anon, authenticated;

-- La clave de servicio escribe (en Supabase ya salta las políticas; esto lo deja explícito).
grant all on all tables    in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- ---------------------------------------------------------------- políticas de lectura
create policy games_public_read on public.games
  for select to anon, authenticated using (true);

-- Una tienda desactivada desaparece de la API (así se apagan los keyshops).
create policy stores_public_read on public.stores
  for select to anon, authenticated using (enabled);

-- Solo ofertas con precio, no vencidas, de tiendas activas y revisadas en los últimos 7 días.
-- Pasada la marca `stale_after` siguen visibles pero con `is_stale = true`; a los 7 días se ocultan del todo.
create policy offers_public_read on public.offers_current
  for select to anon, authenticated
  using (
    available
    and (valid_until is null or valid_until > now())
    and checked_at > now() - interval '7 days'
    and exists (select 1 from public.stores s where s.id = store_id and s.enabled)
  );

-- source_configs, sync_runs y price_history: RLS activada y sin ninguna política ni permiso para anon/authenticated.
-- No hay políticas de insert, update ni delete en ninguna tabla: escribir solo es posible con service_role.

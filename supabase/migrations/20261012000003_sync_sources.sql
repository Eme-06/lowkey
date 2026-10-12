-- LowKey · fuentes de sincronización (Fase 3).
-- Registra las tiendas y fuentes de los proveedores, TODAS APAGADAS: se encienden solo cuando exista permiso,
-- credenciales y un adaptador probado (ver supabase/functions/_shared/adapters.ts).

insert into public.stores (id, name, letter, color, url, category, enabled) values
  ('gog',       'GOG',              'G', '#7c3aed', 'https://www.gog.com/',            'oficial', false),
  ('gmg',       'Green Man Gaming', 'G', '#15803d', 'https://www.greenmangaming.com/', 'oficial', false),
  ('fanatical', 'Fanatical',        'F', '#ea580c', 'https://www.fanatical.com/',      'oficial', false)
on conflict (id) do nothing;

insert into public.source_configs (id, store_id, kind, enabled, interval_minutes, stale_after_minutes, notes) values
  ('gmg-feed',       'gmg',       'api',  false, 120, 360, 'Green Man Gaming (Business Affiliate API). Pendiente: aprobación, API key y formato del feed.'),
  ('fanatical-awin', 'fanatical', 'feed', false, 120, 360, 'Fanatical vía Awin. Pendiente: aprobación en Awin y feed de productos.'),
  ('gog-feed',       'gog',       'feed', false, 120, 360, 'GOG (programa de afiliados, comisión orientativa 6 %). Pendiente: aprobación y feed oficial.'),
  ('ggdeals-api',    null,        'api',  false, 120, 360, 'GG.deals (agrega varias tiendas). La API gratuita es solo no comercial: requiere acuerdo comercial.')
on conflict (id) do nothing;

-- Ajustes internos del proyecto (p. ej. la URL de la Edge Function). Privada: solo service_role y el cron.
create table public.app_settings (
  key        text primary key,
  value      text not null,
  updated_at timestamptz not null default now()
);

alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;
grant all on public.app_settings to service_role;

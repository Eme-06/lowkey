-- LowKey · esquema base (Fase 2).
-- Catálogo editorial (games), tiendas (stores), ofertas vigentes (offers_current), fuentes (source_configs),
-- ejecuciones de sincronización (sync_runs) e historial de precios (price_history).
-- Los importes son enteros en centavos de `currency`. Una oferta = juego + tienda + país + moneda.
-- La seguridad (RLS y permisos) está en la migración siguiente.

create type public.store_category   as enum ('oficial', 'keyshop');
create type public.source_kind      as enum ('manual-editorial', 'feed', 'api');
create type public.image_rights     as enum ('owner-confirmed', 'licensed', 'pending');
create type public.game_kind        as enum ('perm', 'temp', 'wk', 'f2p', 'deal');
create type public.gpu_level        as enum ('ninguna', 'integrada', 'entrada', 'dedicada');
create type public.evidence_level   as enum ('publicados', 'probado', 'comunidad');
create type public.sync_status      as enum ('running', 'ok', 'partial', 'error', 'skipped');

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------- tiendas
create table public.stores (
  id        text primary key check (id ~ '^[a-z0-9-]+$'),
  name      text not null,
  letter    text not null check (char_length(letter) = 1),
  color     text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  url       text not null check (url ~ '^https://'),
  category  public.store_category not null default 'oficial',
  -- Interruptor general: una tienda desactivada no se ve en la API pública (los keyshops arrancan apagados).
  enabled   boolean not null default false
);

-- ---------------------------------------------------------------- juegos (editorial)
create table public.games (
  slug          text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title         text not null,
  -- Las ofertas de otras tiendas se emparejan con este número.
  steam_app_id  integer not null unique check (steam_app_id > 0),
  kind          public.game_kind not null,
  genre         text not null,
  ram_gb        numeric(6, 2) not null check (ram_gb > 0),
  gpu           public.gpu_level not null,
  disk_gb       numeric(8, 2) not null check (disk_gb > 0),
  keep          boolean not null,
  evidence      public.evidence_level not null,
  art_a         text not null check (art_a ~ '^#[0-9a-fA-F]{6}$'),
  art_b         text not null check (art_b ~ '^#[0-9a-fA-F]{6}$'),
  blurb         text not null check (char_length(blurb) >= 20),
  limits        text[] not null default '{}',
  requirements  jsonb not null,
  spanish       text check (spanish in ('es', 'latam', 'both')),
  purchases     boolean,
  source_url    text not null check (source_url ~ '^https://'),
  tested        boolean,
  -- Portada: solo ruta, origen y permiso. Los archivos nunca se guardan aquí.
  image_path            text not null check (image_path ~ '^/juegos/[a-z0-9-]+\.(jpg|png|webp)$'),
  image_remote_url      text not null check (image_remote_url ~ '^https://'),
  image_source          text not null,
  image_rights_status   public.image_rights not null,
  image_attribution     text not null,
  image_checked_at      timestamptz not null,
  alt_text              text not null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (source_url like '%/app/' || steam_app_id || '/%'),
  -- Nunca se publica una imagen sin permiso confirmado.
  check (image_rights_status <> 'pending')
);

create trigger games_updated_at before update on public.games
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------- fuentes de datos
create table public.source_configs (
  id                  text primary key check (id ~ '^[a-z0-9-]+$'),
  store_id            text references public.stores (id),
  kind                public.source_kind not null,
  -- Toda fuente nueva nace apagada: se enciende cuando hay permiso y credenciales.
  enabled             boolean not null default false,
  -- Cada cuántos minutos corre la sincronización (nunca por visita).
  interval_minutes    integer not null default 120 check (interval_minutes >= 15),
  -- Pasado este tiempo desde la última revisión, la oferta se marca "no verificada".
  stale_after_minutes integer not null default 360 check (stale_after_minutes >= 15),
  max_retries         smallint not null default 3 check (max_retries between 0 and 10),
  backoff_base_seconds integer not null default 30 check (backoff_base_seconds >= 1),
  terms_url           text check (terms_url is null or terms_url ~ '^https://'),
  notes               text,
  config              jsonb not null default '{}',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create trigger source_configs_updated_at before update on public.source_configs
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------- ofertas vigentes
create table public.offers_current (
  id               bigint generated always as identity primary key,
  game_slug        text not null references public.games (slug) on update cascade on delete cascade,
  store_id         text not null references public.stores (id),
  region           text not null check (region ~ '^[A-Z]{2}$'),
  currency         text not null check (currency ~ '^[A-Z]{3}$'),
  available        boolean not null,
  price_cents      integer check (price_cents >= 0),
  old_price_cents  integer check (old_price_cents > 0),
  discount         smallint check (discount between 1 and 99),
  -- Precio real de la tienda en otras monedas, en centavos: {"MXN": 8900}.
  regional         jsonb,
  valid_until      timestamptz,
  checked_at       timestamptz not null,
  -- A partir de este momento la oferta se muestra como "no verificada".
  stale_after      timestamptz not null,
  source_id        text not null references public.source_configs (id),
  url              text not null check (url ~ '^https://'),
  affiliate_url    text check (affiliate_url is null or affiliate_url ~ '^https://'),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (game_slug, store_id, region, currency),
  -- Disponible si y solo si hay precio.
  check (available = (price_cents is not null)),
  -- El precio anterior debe ser mayor que el actual.
  check (old_price_cents is null or (price_cents is not null and old_price_cents > price_cents)),
  -- Un descuento solo existe con un precio anterior válido, y debe cuadrar con los dos importes (±1 %).
  check (discount is null or (
    old_price_cents is not null and price_cents is not null
    and abs(round((1 - price_cents::numeric / old_price_cents) * 100) - discount) <= 1
  )),
  check (valid_until is null or valid_until > checked_at),
  check (stale_after > checked_at)
);

create index offers_current_game_idx on public.offers_current (game_slug);
create index offers_current_valid_until_idx on public.offers_current (valid_until);
create index offers_current_checked_at_idx on public.offers_current (checked_at);
-- Índices de las claves foráneas (Postgres no los crea solo).
create index offers_current_store_idx on public.offers_current (store_id);
create index offers_current_source_idx on public.offers_current (source_id);
create index source_configs_store_idx on public.source_configs (store_id);

create trigger offers_current_updated_at before update on public.offers_current
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------- ejecuciones de sincronización
create table public.sync_runs (
  id                  bigint generated always as identity primary key,
  source_id           text not null references public.source_configs (id),
  started_at          timestamptz not null default now(),
  finished_at         timestamptz,
  status              public.sync_status not null default 'running',
  items_seen          integer not null default 0 check (items_seen >= 0),
  items_upserted      integer not null default 0 check (items_upserted >= 0),
  items_failed        integer not null default 0 check (items_failed >= 0),
  http_status         smallint,
  retry_after_seconds integer check (retry_after_seconds is null or retry_after_seconds >= 0),
  error               text,
  check (finished_at is null or finished_at >= started_at)
);

create index sync_runs_source_started_idx on public.sync_runs (source_id, started_at desc);

-- ---------------------------------------------------------------- historial de precios (opcional)
-- Solo se guarda cuando el precio cambia, para cuidar el límite de 500 MB del plan Free.
create table public.price_history (
  id               bigint generated always as identity primary key,
  game_slug        text not null references public.games (slug) on update cascade on delete cascade,
  store_id         text not null references public.stores (id),
  region           text not null,
  currency         text not null,
  price_cents      integer check (price_cents >= 0),
  old_price_cents  integer check (old_price_cents > 0),
  recorded_at      timestamptz not null default now()
);

create index price_history_lookup_idx on public.price_history (game_slug, store_id, region, currency, recorded_at desc);
create index price_history_store_idx on public.price_history (store_id);

create function public.record_price_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT'
     or new.price_cents is distinct from old.price_cents
     or new.old_price_cents is distinct from old.old_price_cents then
    insert into public.price_history (game_slug, store_id, region, currency, price_cents, old_price_cents, recorded_at)
    values (new.game_slug, new.store_id, new.region, new.currency, new.price_cents, new.old_price_cents, new.checked_at);
  end if;
  return new;
end;
$$;

create trigger offers_current_price_history after insert or update on public.offers_current
  for each row execute function public.record_price_change();

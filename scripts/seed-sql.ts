// Convierte el catálogo editorial (src/content) en SQL idempotente para Supabase.
// Es una función pura para poder probarla; el script generate-seed.ts solo escribe el resultado en disco.
import type { Game, Offer, Store } from '../src/lib/types';

/** Fuente de las ofertas actuales: verificación manual. Se considera "no verificada" pasadas 48 h. */
export const MANUAL_SOURCE_ID = 'manual-editorial';
export const MANUAL_STALE_MINUTES = 48 * 60;

const q = (s: string): string => `'${s.replace(/'/g, "''")}'`;
const qOrNull = (s: string | undefined | null): string => (s == null ? 'null' : q(s));
const num = (n: number | undefined | null): string => (n == null ? 'null' : String(n));
const bool = (b: boolean | undefined | null): string => (b == null ? 'null' : b ? 'true' : 'false');
const ts = (iso: string): string => `${q(new Date(iso).toISOString())}::timestamptz`;
const textArray = (items: string[]): string => (items.length ? `array[${items.map(q).join(', ')}]::text[]` : `'{}'::text[]`);
const json = (v: unknown): string => `${q(JSON.stringify(v))}::jsonb`;

const staleAfter = (checkedAt: string): string => new Date(Date.parse(checkedAt) + MANUAL_STALE_MINUTES * 60_000).toISOString();

function storeSql(s: Store, enabled: boolean): string {
  return `insert into public.stores (id, name, letter, color, url, category, enabled)
values (${q(s.id)}, ${q(s.name)}, ${q(s.letter)}, ${q(s.color)}, ${q(s.url)}, ${q(s.category)}, ${bool(enabled)})
on conflict (id) do update set name = excluded.name, letter = excluded.letter, color = excluded.color,
  url = excluded.url, category = excluded.category, enabled = excluded.enabled;`;
}

function gameSql(g: Game): string {
  const i = g.image;
  return `insert into public.games (
  slug, title, steam_app_id, kind, genre, ram_gb, gpu, disk_gb, keep, evidence, art_a, art_b, blurb, limits,
  requirements, spanish, purchases, source_url, tested,
  image_path, image_remote_url, image_source, image_rights_status, image_attribution, image_checked_at, alt_text
) values (
  ${q(g.slug)}, ${q(g.title)}, ${g.steamAppId}, ${q(g.kind)}, ${q(g.genre)}, ${g.ramGb}, ${q(g.gpu)}, ${g.diskGb}, ${bool(g.keep)}, ${q(g.evidence)},
  ${q(g.art[0])}, ${q(g.art[1])}, ${q(g.blurb)}, ${textArray(g.limits)},
  ${json(g.requirements)}, ${qOrNull(g.spanish)}, ${bool(g.purchases)}, ${q(g.sourceUrl)}, ${bool(g.tested)},
  ${q(i.src)}, ${q(i.remoteUrl)}, ${q(i.source)}, ${q(i.rights)}, ${q(i.attribution)}, ${ts(i.checkedAt)}, ${q(i.alt)}
)
on conflict (slug) do update set
  title = excluded.title, steam_app_id = excluded.steam_app_id, kind = excluded.kind, genre = excluded.genre,
  ram_gb = excluded.ram_gb, gpu = excluded.gpu, disk_gb = excluded.disk_gb, keep = excluded.keep,
  evidence = excluded.evidence, art_a = excluded.art_a, art_b = excluded.art_b, blurb = excluded.blurb,
  limits = excluded.limits, requirements = excluded.requirements, spanish = excluded.spanish,
  purchases = excluded.purchases, source_url = excluded.source_url, tested = excluded.tested,
  image_path = excluded.image_path, image_remote_url = excluded.image_remote_url, image_source = excluded.image_source,
  image_rights_status = excluded.image_rights_status, image_attribution = excluded.image_attribution,
  image_checked_at = excluded.image_checked_at, alt_text = excluded.alt_text;`;
}

function offerSql(slug: string, o: Offer): string {
  return `insert into public.offers_current (
  game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, regional,
  valid_until, checked_at, stale_after, source_id, url, affiliate_url
) values (
  ${q(slug)}, ${q(o.store)}, ${q(o.region)}, ${q(o.currency)}, ${bool(o.available)}, ${num(o.priceCents)}, ${num(o.oldPriceCents)}, ${num(o.discount)},
  ${o.regional ? json(o.regional) : 'null'}, ${o.validUntil ? ts(o.validUntil) : 'null'}, ${ts(o.checkedAt)}, ${ts(staleAfter(o.checkedAt))},
  ${q(MANUAL_SOURCE_ID)}, ${q(o.url)}, ${qOrNull(o.affiliateUrl)}
)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount, regional = excluded.regional, valid_until = excluded.valid_until,
  checked_at = excluded.checked_at, stale_after = excluded.stale_after, source_id = excluded.source_id,
  url = excluded.url, affiliate_url = excluded.affiliate_url;`;
}

/** SQL completo de la semilla. Solo se activan las tiendas que tienen ofertas; los keyshops no existen todavía. */
export function buildSeedSql(games: Game[], stores: Store[]): string {
  const withOffers = new Set(games.flatMap((g) => g.offers.map((o) => o.store)));
  const parts: string[] = [
    '-- GENERADO por scripts/generate-seed.ts a partir de src/content. No editar a mano: cambia el catálogo y vuelve a generar.',
    '-- Es idempotente: se puede ejecutar varias veces sin duplicar nada.',
    'begin;',
    '',
    '-- Tiendas',
    ...stores.map((s) => storeSql(s, withOffers.has(s.id) && s.category === 'oficial')),
    '',
    '-- Fuente de las ofertas actuales (verificación manual). Las fuentes automáticas se añaden apagadas en la Fase 3.',
    `insert into public.source_configs (id, store_id, kind, enabled, interval_minutes, stale_after_minutes, notes)
values (${q(MANUAL_SOURCE_ID)}, null, 'manual-editorial', true, 1440, ${MANUAL_STALE_MINUTES},
  'Precios leídos a mano de la ficha oficial de cada tienda. Pasadas 48 h se muestran como no verificados.')
on conflict (id) do update set kind = excluded.kind, enabled = excluded.enabled,
  interval_minutes = excluded.interval_minutes, stale_after_minutes = excluded.stale_after_minutes, notes = excluded.notes;`,
    '',
    '-- Juegos',
    ...games.map(gameSql),
    '',
    '-- Ofertas',
    ...games.flatMap((g) => g.offers.map((o) => offerSql(g.slug, o))),
    '',
    'commit;',
    '',
  ];
  return parts.join('\n');
}

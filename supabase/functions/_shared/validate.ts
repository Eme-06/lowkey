// Normaliza y valida cada registro de un proveedor antes de tocar la base de datos.
// Reglas (plan de backend): emparejar por Steam App ID; el descuento solo existe con un precio anterior válido
// y se calcula con los importes (nunca se confía en el del proveedor); ante la duda, no se publica.
import type { OfferRecord, OfferRow, SourceConfig } from './types.ts';

export interface GameInfo {
  slug: string;
  kind: string;
}
export interface ExistingOffer {
  price_cents: number | null;
}

export interface NormalizeCtx {
  source: SourceConfig;
  games: Map<number, GameInfo>;
  /** Ofertas que ya hay guardadas, por `offerKey`. */
  existing: Map<string, ExistingOffer>;
  knownStores: Set<string>;
  now: Date;
}

export type Outcome =
  | { kind: 'row'; row: OfferRow }
  | { kind: 'ignored'; reason: string }
  | { kind: 'failed'; reason: string };

/** Una oferta se identifica por juego + tienda + país + moneda. */
export const offerKey = (slug: string, store: string, region: string, currency: string) => `${slug}|${store}|${region}|${currency}`;

/** Una bajada de precio de más de este porcentaje frente al valor guardado se considera sospechosa. */
export const SUSPICIOUS_DROP_PCT = 90;

const isHttps = (u: unknown): u is string => typeof u === 'string' && /^https:\/\/\S+$/.test(u);
const isCents = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0;

export function normalizeRecord(rec: OfferRecord, ctx: NormalizeCtx): Outcome {
  const { source, now } = ctx;
  const game = ctx.games.get(rec.steamAppId);
  if (!game) return { kind: 'ignored', reason: `juego desconocido (Steam ${rec.steamAppId})` };

  const tag = `${game.slug}/${rec.storeId}`;
  const fail = (reason: string): Outcome => ({ kind: 'failed', reason: `${tag}: ${reason}` });

  if (source.store_id && rec.storeId !== source.store_id) return fail(`la fuente ${source.id} solo puede escribir en ${source.store_id}`);
  if (!ctx.knownStores.has(rec.storeId)) return fail('tienda desconocida');
  if (!/^[A-Z]{2}$/.test(rec.region)) return fail(`país inválido (${rec.region})`);
  if (!/^[A-Z]{3}$/.test(rec.currency)) return fail(`moneda inválida (${rec.currency})`);
  if (!isHttps(rec.url)) return fail('el enlace debe ser HTTPS');

  const checkedAt = now.toISOString();
  const staleAfter = new Date(now.getTime() + source.stale_after_minutes * 60_000).toISOString();
  const affiliate = isHttps(rec.affiliateUrl) ? rec.affiliateUrl : null; // un enlace de afiliado inválido se descarta, no la oferta
  const base = {
    game_slug: game.slug,
    store_id: rec.storeId,
    region: rec.region,
    currency: rec.currency,
    checked_at: checkedAt,
    stale_after: staleAfter,
    source_id: source.id,
    url: rec.url,
    affiliate_url: affiliate,
  };

  // Ya no está disponible en la tienda.
  if (rec.priceCents === null) {
    return { kind: 'row', row: { ...base, available: false, price_cents: null, old_price_cents: null, discount: null, valid_until: null } };
  }
  if (!isCents(rec.priceCents)) return fail(`precio inválido (${String(rec.priceCents)}): debe ser un entero de centavos`);
  const price = rec.priceCents;

  let validUntil: string | null = null;
  if (rec.validUntil) {
    const t = Date.parse(rec.validUntil);
    if (Number.isNaN(t)) return fail(`fecha de vencimiento inválida (${rec.validUntil})`);
    if (t <= now.getTime()) return { kind: 'ignored', reason: `${tag}: oferta ya vencida` };
    validUntil = new Date(t).toISOString();
  }

  // Protecciones contra datos absurdos del proveedor.
  if (price === 0 && game.kind === 'deal') return fail('precio 0 en un juego de pago');
  const before = ctx.existing.get(offerKey(game.slug, rec.storeId, rec.region, rec.currency))?.price_cents;
  if (before != null && before > 0 && price < before * (1 - SUSPICIOUS_DROP_PCT / 100)) {
    return fail(`bajada sospechosa (${before} → ${price}); queda sin cambios hasta revisarla`);
  }

  // El descuento solo existe con un precio anterior válido y se calcula con los importes.
  let old: number | null = null;
  let discount: number | null = null;
  if (isCents(rec.oldPriceCents) && rec.oldPriceCents > price) {
    const pct = Math.round((1 - price / rec.oldPriceCents) * 100);
    if (pct >= 1 && pct <= 99) {
      old = rec.oldPriceCents;
      discount = pct;
    }
  }

  return { kind: 'row', row: { ...base, available: true, price_cents: price, old_price_cents: old, discount, valid_until: validUntil } };
}

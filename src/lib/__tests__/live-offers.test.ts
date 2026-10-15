// Pruebas de las ofertas en vivo: validación de lo que llega de la API, mezcla con el catálogo y fallos.
import { describe, expect, it, vi } from 'vitest';
import { GAMES } from '@/content/games';
import { STALE_AFTER_MS, bestOffer, hasActiveOffer, isOfferStale } from '@/lib/games';
import { fetchLiveOffers, isOfferDto, mergeLiveOffers, offerFromDto, parseLiveOffers } from '@/lib/live-offers';
import type { OfferDto } from '@/lib/offers-api';
import type { Offer } from '@/lib/types';

const dto = (over: Partial<OfferDto> = {}): OfferDto => ({
  game: 'celeste', store: 'steam', region: 'US', currency: 'USD', priceCents: 399, oldPriceCents: 1999, discount: 80, regional: null,
  validUntil: '2026-10-30T17:00:00.000Z', checkedAt: '2026-10-12T16:00:00.000Z', url: 'https://store.steampowered.com/app/504230/',
  affiliateUrl: null, isStale: false, ...over,
});
const NOW = new Date('2026-10-12T17:00:00.000Z');

describe('isOfferDto / parseLiveOffers', () => {
  it('acepta una oferta bien formada', () => {
    expect(isOfferDto(dto())).toBe(true);
    expect(isOfferDto(dto({ oldPriceCents: null, discount: null, validUntil: null }))).toBe(true);
  });

  it('rechaza lo que no se puede confiar', () => {
    for (const bad of [null, 'x', {}, dto({ priceCents: 4.5 }), dto({ priceCents: -1 }), dto({ url: 'http://x.com/' }), dto({ checkedAt: 'ayer' }),
      { ...dto(), isStale: 'no' }, { ...dto(), game: 7 }, dto({ affiliateUrl: 'http://malo.com/' })]) {
      expect(isOfferDto(bad), JSON.stringify(bad)).toBe(false);
    }
  });

  it('valida la respuesta completa y descarta solo las filas malas', () => {
    expect(parseLiveOffers({ generatedAt: '2026-10-12T16:00:00.000Z', offers: [dto(), { basura: true }] })?.offers).toHaveLength(1);
    for (const bad of [null, [], {}, { offers: [] }, { generatedAt: 'x', offers: [] }, { generatedAt: '2026-10-12T16:00:00.000Z', offers: 'no' }]) {
      expect(parseLiveOffers(bad), JSON.stringify(bad)).toBeNull();
    }
  });
});

describe('offerFromDto', () => {
  it('convierte una oferta de la API en una oferta de la web, con la marca de no verificada', () => {
    expect(offerFromDto(dto({ isStale: true }))).toEqual<Offer>({
      store: 'steam', available: true, currency: 'USD', region: 'US', priceCents: 399, oldPriceCents: 1999, discount: 80,
      validUntil: '2026-10-30T17:00:00.000Z', checkedAt: '2026-10-12T16:00:00.000Z', source: 'api', url: 'https://store.steampowered.com/app/504230/', stale: true,
    });
  });

  it('el descuento solo viaja con precio anterior', () => {
    const o = offerFromDto(dto({ oldPriceCents: null, discount: 80 }))!;
    expect(o.oldPriceCents).toBeUndefined();
    expect(o.discount).toBeUndefined();
  });

  it('conserva el enlace de afiliado y los precios regionales', () => {
    const o = offerFromDto(dto({ affiliateUrl: 'https://track.example.com/?a=1', regional: { MXN: 8900 } }))!;
    expect(o.affiliateUrl).toBe('https://track.example.com/?a=1');
    expect(o.regional).toEqual({ MXN: 8900 });
  });

  it('ignora tiendas que la web no conoce y monedas que no son USD', () => {
    expect(offerFromDto(dto({ store: 'tienda-rara' }))).toBeNull();
    expect(offerFromDto(dto({ currency: 'EUR' }))).toBeNull(); // la web interpreta los centavos como dólares
  });
});

describe('mergeLiveOffers', () => {
  it('sin ofertas en vivo devuelve el catálogo tal cual (copia estática)', () => {
    expect(mergeLiveOffers(GAMES, [])).toBe(GAMES);
  });

  it('con ofertas en vivo manda la API: precios nuevos y desaparece lo que no tiene oferta', () => {
    const merged = mergeLiveOffers(GAMES, [dto(), dto({ game: 'brawlhalla', priceCents: 0, oldPriceCents: null, discount: null, validUntil: null })]);
    expect(merged.map((g) => g.slug).sort()).toEqual(['brawlhalla', 'celeste']);
    const celeste = merged.find((g) => g.slug === 'celeste')!;
    expect(bestOffer(celeste, NOW)).toMatchObject({ priceCents: 399, discount: 80, source: 'api' });
    expect(celeste.title).toBe('Celeste'); // lo editorial no cambia
    expect(celeste.image.src).toBe('/juegos/celeste.jpg');
  });

  it('no modifica el catálogo original', () => {
    const before = JSON.stringify(GAMES.find((g) => g.slug === 'celeste')!.offers);
    mergeLiveOffers(GAMES, [dto()]);
    expect(JSON.stringify(GAMES.find((g) => g.slug === 'celeste')!.offers)).toBe(before);
  });

  it('si ninguna oferta en vivo es utilizable, conserva la copia estática en vez de dejar la web vacía', () => {
    expect(mergeLiveOffers(GAMES, [dto({ store: 'tienda-rara' }), dto({ currency: 'EUR' })])).toBe(GAMES);
  });

  it('las ofertas vencidas de la API siguen ocultándose con el reloj del navegador', () => {
    const merged = mergeLiveOffers(GAMES, [dto({ validUntil: '2026-10-12T16:30:00.000Z' })]);
    expect(hasActiveOffer(merged[0], NOW)).toBe(false);
  });

  it('un juego puede tener varias ofertas en vivo (varias tiendas)', () => {
    const merged = mergeLiveOffers(GAMES, [dto(), dto({ store: 'gog', priceCents: 349, url: 'https://www.gog.com/game/celeste' })]);
    expect(merged[0].offers.map((o) => o.store).sort()).toEqual(['gog', 'steam']);
    expect(bestOffer(merged[0], NOW).store).toBe('gog');
  });
});

describe('isOfferStale', () => {
  const offer = (over: Partial<Offer> = {}): Offer => ({ ...GAMES[0].offers[0], ...over });
  it('manda la marca de la API', () => {
    expect(isOfferStale(offer({ stale: true, checkedAt: NOW.toISOString() }), NOW)).toBe(true);
    expect(isOfferStale(offer({ stale: false, checkedAt: '2020-01-01T00:00:00Z' }), NOW)).toBe(false);
  });
  it('en la copia estática se calcula por antigüedad (48 h)', () => {
    const at = (ms: number) => offer({ checkedAt: new Date(NOW.getTime() - ms).toISOString() });
    expect(isOfferStale(at(STALE_AFTER_MS - 1000), NOW)).toBe(false);
    expect(isOfferStale(at(STALE_AFTER_MS + 1000), NOW)).toBe(true);
  });
});

describe('fetchLiveOffers', () => {
  const json = (body: unknown, init: ResponseInit = {}) =>
    vi.fn(async () => new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' }, ...init })) as unknown as typeof fetch;

  it('devuelve las ofertas de la API', async () => {
    const f = json({ generatedAt: '2026-10-12T16:00:00.000Z', region: 'US', offers: [dto()] });
    expect((await fetchLiveOffers({ fetch: f }))?.offers).toHaveLength(1);
    expect((f as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0]).toBe('/api/offers?region=US');
  });

  it('devuelve null ante cualquier fallo, para que la web use la copia estática', async () => {
    expect(await fetchLiveOffers({ fetch: json({ error: 'x' }, { status: 503 }) })).toBeNull();
    expect(await fetchLiveOffers({ fetch: json({ no: 'valida' }) })).toBeNull();
    expect(await fetchLiveOffers({ fetch: vi.fn(async () => new Response('<html>404</html>', { status: 200, headers: { 'content-type': 'text/html' } })) as unknown as typeof fetch })).toBeNull();
    expect(await fetchLiveOffers({ fetch: vi.fn(async () => { throw new TypeError('Failed to fetch'); }) as unknown as typeof fetch })).toBeNull();
    expect(await fetchLiveOffers({ fetch: vi.fn(async () => new Response('{no json', { status: 200, headers: { 'content-type': 'application/json' } })) as unknown as typeof fetch })).toBeNull();
  });

  it('llama a fetch sin `this`', async () => {
    let usedThis: unknown = 'sin llamar';
    const strict = function (this: unknown) { usedThis = this; return Promise.resolve(new Response('{}', { headers: { 'content-type': 'application/json' } })); } as unknown as typeof fetch;
    await fetchLiveOffers({ fetch: strict });
    expect(usedThis).toBeUndefined();
  });
});

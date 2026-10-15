'use client';
// Ficha completa de un juego.

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { EVIDENCE_LABEL, RATES_AS_OF, STORES } from '@/content/catalog';
import { checkedLabel, expiryLabel, formatDay } from '@/lib/dates';
import { gamesForMode } from '@/lib/filters';
import { GPU_LABEL, GPU_RANK, availableOffers, bestOffer, formatGb, isOfferStale, isStoreVisible, offerDiff, outboundRel, outboundUrl } from '@/lib/games';
import { summarize, type HistorySummary } from '@/lib/history';
import { formatUsd } from '@/lib/money';
import type { Game, GpuLevel, Offer, SpanishSupport } from '@/lib/types';
import { Badge, ExpiryRow, GameCard, artStyle } from './GameCard';
import { GameImage } from './GameImage';
import { Icon } from './Icon';
import { LowTag, PriceHistory, usePriceHistory } from './PriceHistory';
import { useApp } from './Providers';

const SPANISH_LABEL: Record<SpanishSupport, string> = { es: 'Español (España)', latam: 'Español (Latinoamérica)', both: 'Español (España y Latinoamérica)' };

function StoreLogo({ offer, small }: { offer: Offer; small?: boolean }) {
  const s = STORES[offer.store];
  return (
    <span className="store-logo" style={{ background: s.color, ...(small ? { width: 28, height: 28, fontSize: 13 } : {}) }}>
      {s.letter}
    </span>
  );
}

function PriceText({ cents, regional }: { cents: number; regional?: Offer['regional'] }) {
  const { money } = useApp();
  const m = money(cents, regional);
  return (
    <span style={{ whiteSpace: 'nowrap' }}>
      {m.approx && (
        <span className="approx" title={`Precio estimado: conversión con la tasa del ${formatDay(`${RATES_AS_OF}T12:00:00-04:00`)}. No es el precio de la tienda.`}>
          ≈
        </span>
      )}
      {m.text}
    </span>
  );
}

/** Tabla de precios por tienda, con la mejor opción resaltada. */
function PriceComparison({ game }: { game: Game }) {
  const { country, money, setCountryOpen, now } = useApp();
  const best = bestOffer(game, now);
  const offers = game.offers.filter(isStoreVisible);
  const count = availableOffers(game, now).length;
  const store = STORES[best.store];

  if (game.kind !== 'deal') {
    return (
      <section aria-labelledby="cmp-t">
        <div className="cmp-head">
          <h2 className="h3-title" id="cmp-t">
            Precio
          </h2>
        </div>
        <div className="note">
          <Icon name="info" size={18} />
          <span>
            <b>Gratis en {store.name}</b>
            Se puede jugar sin pagar. {game.purchases ? 'Tiene compras opcionales dentro del juego.' : ''} El precio y las condiciones los confirma la tienda oficial.
          </span>
        </div>
      </section>
    );
  }

  const rate = country.currency !== 'USD' ? `1 US$ = ${country.symbol} ${country.rate.toLocaleString('es-DO', { maximumFractionDigits: 2 })}` : null;
  const ratesDay = formatDay(`${RATES_AS_OF}T12:00:00-04:00`);

  return (
    <section aria-labelledby="cmp-t">
      <div className="cmp-head">
        <h2 className="h3-title" id="cmp-t">
          {count > 1 ? 'Compara precios en otras tiendas' : 'Precio en la tienda oficial'}
        </h2>
        <button type="button" className="pill" onClick={() => setCountryOpen(true)}>
          <Icon name="globe" size={16} />
          {country.name} · {country.symbol}
          <Icon name="down" size={14} />
        </button>
      </div>
      <p className="cmp-intro">
        Precio de la tienda de EE. UU. en dólares, revisado {checkedLabel(best.checkedAt, now)}.
        {isOfferStale(best, now) ? ' Hace más de 48 horas que no se verifica: confirma el precio en la tienda antes de comprar.' : ''}
        {rate ? ` En ${country.name} se muestra el equivalente aproximado (≈) con la tasa del ${ratesDay}.` : ''}
      </p>
      <div className="cmp">
        <div className="cmp-row head">
          <span>Tienda</span>
          <span>Precio</span>
          <span>Descuento</span>
          <span>Diferencia</span>
          <span />
        </div>
        {offers.map((o) => {
          const s = STORES[o.store];
          if (!o.available) {
            return (
              <div key={o.store} className="cmp-row na">
                <div className="store">
                  <StoreLogo offer={o} />
                  <div>
                    <b>{s.name}</b>
                    <small className="off">No disponible</small>
                  </div>
                </div>
                <span className="diff" style={{ gridColumn: '2 / -1' }}>
                  <Icon name="info" size={16} />
                  Sin precio verificado
                </span>
              </div>
            );
          }
          const isBest = o === best;
          const diff = offerDiff(o, best, country);
          return (
            <div key={o.store} className={`cmp-row${isBest ? ' best' : ''}`}>
              <div className="store">
                <StoreLogo offer={o} />
                <div>
                  <b>{s.name}</b>
                  <small>
                    <Icon name="clock" size={12} /> {expiryLabel(o.validUntil, now, { noDate: 'Sin fecha' })}
                  </small>
                </div>
              </div>
              <div className="pr">
                <strong>
                  <PriceText cents={o.priceCents!} regional={o.regional} />
                </strong>
                {o.oldPriceCents ? <span className="old">{money(o.oldPriceCents).text}</span> : null}
              </div>
              <div>{o.discount ? <span className="disc">-{o.discount}%</span> : null}</div>
              <span className={`diff${isBest ? ' best' : ''}`}>
                {isBest ? (
                  <>
                    <Icon name="check" size={16} />
                    {count > 1 ? 'Mejor precio' : 'Precio verificado'}
                  </>
                ) : (
                  `+${diff.money.text} (+${diff.pct}%)`
                )}
              </span>
              <a className={`btn ${isBest ? 'btn-primary' : 'btn-outline'} btn-sm`} href={outboundUrl(o)} target="_blank" rel={outboundRel(o)}>
                {isBest ? `Ir a ${s.name}` : 'Ver oferta'} <Icon name="out" size={14} />
              </a>
            </div>
          );
        })}
      </div>
      <div className="note">
        <Icon name="info" size={18} />
        <span>
          <b>{count > 1 ? '¿Otra moneda? Cambia el país arriba.' : 'Por ahora solo hay precios verificados de Steam.'}</b>
          {count > 1 ? '' : 'Iremos sumando otras tiendas oficiales para que puedas comparar. '}
          Los precios y las ofertas cambian por país y por hora; el precio final lo confirma siempre la tienda oficial.
          {rate ? ` Tasa de referencia: ${rate} (${ratesDay}).` : ''}{' '}
          <Link prefetch={false} href="/metodologia/" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
            Cómo verificamos los precios
          </Link>
          .
        </span>
      </div>
    </section>
  );
}

/** Requisitos tal como los publica la tienda. */
function Requirements({ game }: { game: Game }) {
  const { now } = useApp();
  const best = availableOffers(game).length ? bestOffer(game, now) : null;
  const { min, rec } = game.requirements;
  const rows: Array<[string, string, string | undefined]> = [
    ['SO', min.os, rec?.os],
    ['CPU', min.cpu, rec?.cpu],
    ['RAM', min.ram, rec?.ram],
    ['GPU', min.gpu, rec?.gpu],
    ['Disco', min.disk, rec?.disk],
  ];
  return (
    <section>
      <h2 className="h3-title">Requisitos</h2>
      <div className="evidence">
        <span className="tagev">{EVIDENCE_LABEL[game.evidence]}</span>
        <span>
          Fuente:{' '}
          <a href={game.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
            ficha oficial{best ? ` en ${STORES[best.store].name}` : ''}
          </a>
          {best ? ` · revisado ${checkedLabel(best.checkedAt, now)}` : ''}
        </span>
      </div>
      <div className="req">
        <div className="req-row head">
          <span>-</span>
          <span>Mínimos</span>
          <span>Recomendados</span>
        </div>
        {rows.map(([k, a, b]) => (
          <div key={k} className="req-row">
            <span>{k}</span>
            <span>{a}</span>
            <span>{b ?? 'No indica'}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function PcChecker({ game }: { game: Game }) {
  const [ram, setRam] = useState(4);
  const [gpu, setGpu] = useState<GpuLevel>('integrada');
  const [disk, setDisk] = useState(10);
  const lacks: string[] = [];
  if (ram < game.ramGb) lacks.push(`RAM (necesitas ${formatGb(game.ramGb)})`);
  if (GPU_RANK[gpu] < GPU_RANK[game.gpu]) lacks.push(`gráfica (necesitas ${GPU_LABEL[game.gpu]})`);
  if (disk < game.diskGb) lacks.push(`espacio en disco (necesitas ${formatGb(game.diskGb)})`);
  const ok = lacks.length === 0;
  return (
    <section className="checker" aria-labelledby="chk-t">
      <div>
        <h2 className="h3-title" id="chk-t">
          ¿Corre en tu PC?
        </h2>
        <p className="sub">Compara tu equipo con los requisitos mínimos publicados. No es una prueba de rendimiento.</p>
      </div>
      <div className="fields">
        <label className="field">
          RAM
          <select value={ram} onChange={(e) => setRam(Number(e.target.value))}>
            {[1, 2, 4, 6, 8, 12, 16].map((v) => (
              <option key={v} value={v}>
                {v} GB
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Tarjeta gráfica
          <select value={gpu} onChange={(e) => setGpu(e.target.value as GpuLevel)}>
            <option value="ninguna">Ninguna / muy antigua</option>
            <option value="integrada">Integrada</option>
            <option value="entrada">De entrada</option>
            <option value="dedicada">Dedicada</option>
          </select>
        </label>
        <label className="field">
          Espacio libre
          <select value={disk} onChange={(e) => setDisk(Number(e.target.value))}>
            {[1, 2, 5, 10, 20, 50, 100].map((v) => (
              <option key={v} value={v}>
                {v} GB o más
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className={`result${ok ? '' : ' warn'}`}>
        <Icon name={ok ? 'check' : 'alert'} size={20} />
        <div>
          <b>{ok ? 'Probablemente sí' : 'Probablemente no'}</b>
          <span>
            {ok
              ? 'Cumples los mínimos publicados. Esto no garantiza FPS estables en tu equipo.'
              : `Te faltaría: ${lacks.join(', ')}. Los mínimos publicados no son una prueba de rendimiento.`}
          </span>
        </div>
      </div>
    </section>
  );
}

function BuyBox({ game, history }: { game: Game; history: HistorySummary | null }) {
  const { money, country, now } = useApp();
  const best = bestOffer(game, now);
  const deal = game.kind === 'deal';
  const free = best.priceCents === 0;
  const avail = availableOffers(game, now);
  const others = avail.filter((o) => o !== best);
  const store = STORES[best.store];
  const line = deal ? (avail.length > 1 ? `Mejor precio entre ${avail.length} tiendas` : `Precio verificado en ${store.name}`) : free ? 'Gratis para jugar' : '';
  return (
    <>
      <div className="buybox">
        <Badge game={game} />
        <div className={`big-price${free ? ' free' : ''}`}>
          <PriceText cents={best.priceCents!} regional={best.regional} />
          {best.oldPriceCents ? <span className="old">{money(best.oldPriceCents).text}</span> : null}
          {deal && best.discount ? <span className="disc">-{best.discount}%</span> : null}
        </div>
        {line && (
          <div className="best-line">
            <Icon name="check" size={18} />
            {line}
          </div>
        )}
        <LowTag summary={history} />
        <div className="kv">
          <div><span>Tienda</span><b>{store.name}</b></div>
          <div><span>Región</span><b>{country.name}</b></div>
          <div><span>Moneda</span><b>{country.symbol} ({country.currency})</b></div>
          {!free && country.currency !== 'USD' && (
            <div><span>Precio en la tienda</span><b>{formatUsd(best.priceCents!)}</b></div>
          )}
          <div><span>Vigencia</span><b>{expiryLabel(best.validUntil, now, { noDate: 'Sin fecha' })}</b></div>
          <div>
            <span>Revisado</span>
            <b>
              {checkedLabel(best.checkedAt, now)}
              {isOfferStale(best, now) && (
                <span className="stale-flag" title="Hace más de 48 horas que no se verifica este precio">
                  <Icon name="alert" size={12} /> No verificado
                </span>
              )}
            </b>
          </div>
        </div>
        <a className="btn btn-primary btn-block" href={outboundUrl(best)} target="_blank" rel={outboundRel(best)}>
          Ir a {store.name} (tienda oficial) <Icon name="out" size={16} />
        </a>
        {best.affiliateUrl && (
          <p className="fine">
            Enlace de afiliado: si compras, LowKey puede recibir una comisión sin costo extra para ti.{' '}
            <Link prefetch={false} href="/afiliados/" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
              Más información
            </Link>
          </p>
        )}
        <Link prefetch={false} className="btn btn-outline btn-sm btn-block" href="/contacto/">
          <Icon name="alert" size={16} /> Reportar precio o enlace vencido
        </Link>
        <p className="fine">
          El precio verificado es el de la tienda de EE. UU.; el precio final en tu país puede variar. Confirma siempre en el sitio oficial.
        </p>
      </div>
      {deal && others.length > 0 && (
        <div className="others">
          <h3>El mismo juego en otras tiendas</h3>
          {others.map((o) => {
            const diff = offerDiff(o, best, country);
            return (
              <div key={o.store} className="o">
                <StoreLogo offer={o} small />
                <div>
                  {STORES[o.store].name}
                  <small>
                    +{diff.money.text} (+{diff.pct}%)
                  </small>
                </div>
                <strong>
                  <PriceText cents={o.priceCents!} regional={o.regional} />
                </strong>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

function StickyBuy({ game }: { game: Game }) {
  const { now } = useApp();
  const best = bestOffer(game, now);
  const store = STORES[best.store];
  useEffect(() => {
    document.body.classList.add('has-sticky');
    return () => document.body.classList.remove('has-sticky');
  }, []);
  return (
    <div className="sticky-buy">
      <div className="p">
        <strong>
          <PriceText cents={best.priceCents!} regional={best.regional} />
        </strong>
        <small>{game.kind === 'deal' ? `${store.name} · ${expiryLabel(best.validUntil, now, { noDate: 'Sin fecha' })}` : 'Gratis para jugar'}</small>
      </div>
      <a className="btn btn-primary" href={outboundUrl(best)} target="_blank" rel={outboundRel(best)}>
        Ir a {store.name} <Icon name="out" size={16} />
      </a>
    </div>
  );
}

function GameDetailLive({ game }: { game: Game }) {
  const { now, games } = useApp();
  const deal = game.kind === 'deal';
  const similar = gamesForMode(games, 'pc', now)
    .filter((x) => x.slug !== game.slug && (x.kind === 'deal') === deal)
    .sort((a, b) => Math.abs(a.ramGb - game.ramGb) - Math.abs(b.ramGb - game.ramGb))
    .slice(0, 3);
  const best = bestOffer(game, now);
  // Historial solo para compras (un juego gratis no tiene precio que comparar). Se compara con el mejor precio de hoy en dólares.
  const history = usePriceHistory(deal ? game.slug : null);
  const historySummary = deal && history.status === 'ready' && best.currency === 'USD' ? summarize(history.points, best.priceCents!, now.getTime()) : null;
  const facts: Array<[string, string]> = [
    ['Tienda', STORES[best.store].name],
    ['Espacio en disco', formatGb(game.diskGb)],
    ['Idioma', game.spanish ? SPANISH_LABEL[game.spanish] : 'Sin español'],
    ['Modelo', deal ? 'Compra única' : 'Gratis para jugar'],
    ...(game.purchases ? ([['Compras dentro del juego', 'Sí']] as Array<[string, string]>) : []),
    ['Datos', 'Ficha oficial de la tienda'],
  ];
  const tags = [game.genre, 'Windows', ...(game.spanish ? ['Español'] : [])];

  return (
    <main className="container">
      <div className="crumbs">
        <Link prefetch={false} href="/">
          Inicio
        </Link>
        <span>/</span>
        <Link prefetch={false} href={deal ? '/ofertas/' : '/gratis/'}>
          {deal ? 'Ofertas' : 'Juegos gratis'}
        </Link>
        <span>/</span>
        <b>{game.title}</b>
      </div>
      <div className="detail">
        <div className="detail-main">
          <div className="d-head">
            <h1>{game.title}</h1>
            <div className="tags">
              {tags.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="art hero-art" style={artStyle(game.art)}>
            <GameImage game={game} eager />
            <Badge game={game} />
          </div>
          <PriceComparison game={game} />
          {deal && <PriceHistory title={game.title} state={history} summary={historySummary} currentCents={best.priceCents!} />}
          <section>
            <h2 className="h3-title">Qué es</h2>
            <p className="prose">{game.blurb}</p>
            <div style={{ marginTop: 10 }}>
              <ExpiryRow game={game} />
            </div>
            {game.limits.length > 0 && (
              <div className="callout">
                <b>
                  <Icon name="alert" size={16} />
                  Ten en cuenta
                </b>
                <ul>
                  {game.limits.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
          <Requirements game={game} />
          <PcChecker game={game} />
          <section>
            <h2 className="h3-title">Antes de instalar</h2>
            <div className="facts-grid">
              {facts.map(([k, v]) => (
                <div key={k} className="fact">
                  <small>{k}</small>
                  <b>{v}</b>
                </div>
              ))}
            </div>
          </section>
        </div>
        <aside className="aside" aria-label="Precio y compra">
          <BuyBox game={game} history={historySummary} />
        </aside>
      </div>
      {similar.length > 0 && (
        <section style={{ paddingBottom: 40 }}>
          <div className="section-head">
            <div>
              <h2>Más juegos para PC modestas</h2>
            </div>
          </div>
          <div className="cards" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))' }}>
            {similar.map((g) => (
              <GameCard key={g.slug} game={g} />
            ))}
          </div>
        </section>
      )}
      <StickyBuy game={game} />
    </main>
  );
}

/** Juego sin ninguna oferta vigente en la API: se explica en lugar de mostrar un precio que ya no vale. */
function NoOffer({ game }: { game: Game }) {
  return (
    <main className="container">
      <div className="crumbs">
        <Link prefetch={false} href="/">
          Inicio
        </Link>
        <span>/</span>
        <Link prefetch={false} href="/ofertas/">
          Ofertas
        </Link>
        <span>/</span>
        <b>{game.title}</b>
      </div>
      <div className="detail-main" style={{ maxWidth: 820, paddingBottom: 40 }}>
        <div className="d-head">
          <h1>{game.title}</h1>
        </div>
        <div className="art hero-art" style={artStyle(game.art)}>
          <GameImage game={game} eager />
        </div>
        <div className="note">
          <Icon name="info" size={18} />
          <span>
            <b>Sin oferta vigente por ahora</b>
            No tenemos un precio verificado y vigente de este juego: la oferta pudo terminar o llevar mucho tiempo sin revisarse. Puedes consultar la{' '}
            <a href={game.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
              ficha oficial
            </a>{' '}
            o ver <Link prefetch={false} href="/ofertas/" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>las ofertas vigentes</Link>.
          </span>
        </div>
        <section>
          <h2 className="h3-title">Qué es</h2>
          <p className="prose">{game.blurb}</p>
        </section>
        <Requirements game={game} />
      </div>
    </main>
  );
}

/**
 * Ficha de un juego. Arranca con la copia estática; cuando la API responde, usa las ofertas en vivo.
 * Si la API responde y este juego ya no tiene ninguna oferta, muestra el aviso en vez de un precio viejo.
 */
export function GameDetail({ game }: { game: Game }) {
  const { getGame, liveStatus } = useApp();
  const current = getGame(game.slug);
  if (liveStatus === 'live' && !current) return <NoOffer game={game} />;
  return <GameDetailLive game={current ?? game} />;
}

'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { EVIDENCE_LABEL, STORES } from '@/content/catalog';
import { GAMES } from '@/content/games';
import { checkedLabel, getNow } from '@/lib/dates';
import { GPU_LABEL, GPU_RANK, availableOffers, bestOffer, offerDiff } from '@/lib/games';
import type { Game, GpuLevel, Offer } from '@/lib/types';
import { Badge, ExpiryRow, GameCard, artStyle } from './GameCard';
import { Icon } from './Icon';
import { useApp } from './Providers';

function StoreLogo({ offer, small }: { offer: Offer; small?: boolean }) {
  const s = STORES[offer.store];
  return (
    <span className="store-logo" style={{ background: s.color, ...(small ? { width: 28, height: 28, fontSize: 13 } : {}) }}>
      {s.letter}
    </span>
  );
}

function PriceText({ dop, regional }: { dop: number; regional?: Offer['regional'] }) {
  const { money } = useApp();
  const m = money(dop, regional);
  return (
    <>
      {m.approx && (
        <span className="approx" title="Conversión aproximada con tasa de ejemplo">
          ≈
        </span>
      )}
      {m.text}
    </>
  );
}

function offerExpiry(o: Offer): string {
  if (!o.validUntil) return 'Sin fecha';
  const days = Math.max(0, Math.floor((Date.parse(o.validUntil) - getNow().getTime()) / 86_400_000));
  return `Vence en ${days} d`;
}

/** Tabla de precios en otras tiendas, con la mejor opción resaltada. */
function PriceComparison({ game }: { game: Game }) {
  const { country, money, setCountryOpen } = useApp();
  const best = bestOffer(game);

  if (game.kind !== 'deal') {
    return (
      <section aria-labelledby="cmp-t">
        <div className="cmp-head">
          <h2 className="h3-title" id="cmp-t">
            Compara precios en otras tiendas
          </h2>
        </div>
        <div className="note">
          <Icon name="info" size={18} />
          <span>
            <b>Gratis en {STORES[best.store].name}</b>
            Este juego no se vende en otras tiendas, así que no hay nada que comparar.{' '}
            {game.kind === 'perm' || game.kind === 'f2p' ? 'Es gratis de forma permanente.' : 'La promoción es temporal: revisa la fecha de vencimiento.'}
          </span>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="cmp-t">
      <div className="cmp-head">
        <h2 className="h3-title" id="cmp-t">
          Compara precios en otras tiendas
        </h2>
        <button type="button" className="pill" onClick={() => setCountryOpen(true)}>
          <Icon name="globe" size={16} />
          {country.name} · {country.symbol}
          <Icon name="down" size={14} />
        </button>
      </div>
      <p className="cmp-intro">
        Precios de tienda para la región elegida, verificados a mano ({checkedLabel(best.checkedAt, getNow())}). Si una tienda no tiene precio regional,
        mostramos una conversión aproximada (≈).
      </p>
      <div className="cmp">
        <div className="cmp-row head">
          <span>Tienda</span>
          <span>Precio</span>
          <span>Descuento</span>
          <span>Diferencia</span>
          <span />
        </div>
        {game.offers.map((o) => {
          const store = STORES[o.store];
          if (!o.available) {
            return (
              <div key={o.store} className="cmp-row na">
                <div className="store">
                  <StoreLogo offer={o} />
                  <div>
                    <b>{store.name}</b>
                    <small className="off">No disponible en tu región</small>
                  </div>
                </div>
                <span className="diff" style={{ gridColumn: '2 / -1' }}>
                  <Icon name="info" size={16} />
                  Sin precio para tu región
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
                  <b>{store.name}</b>
                  <small>
                    <Icon name="clock" size={12} /> {offerExpiry(o)}
                  </small>
                </div>
              </div>
              <div className="pr">
                <strong>
                  <PriceText dop={o.priceDop!} regional={o.regional} />
                </strong>
                {o.oldPriceDop ? <span className="old">{money(o.oldPriceDop).text}</span> : null}
              </div>
              <div>{o.discount ? <span className="disc">-{o.discount}%</span> : null}</div>
              <span className={`diff${isBest ? ' best' : ''}`}>
                {isBest ? (
                  <>
                    <Icon name="check" size={16} />
                    Mejor precio
                  </>
                ) : (
                  `+${diff.money.text} (+${diff.pct}%)`
                )}
              </span>
              <a className={`btn ${isBest ? 'btn-primary' : 'btn-outline'} btn-sm`} href={o.url} target="_blank" rel="noopener noreferrer">
                {isBest ? `Ir a ${store.name}` : 'Ver oferta'} <Icon name="out" size={14} />
              </a>
            </div>
          );
        })}
      </div>
      <div className="note">
        <Icon name="info" size={18} />
        <span>
          <b>¿Otra moneda? Cambia el país arriba.</b>
          Los precios y las ofertas cambian por país y por hora. El precio final lo confirma siempre la tienda oficial. Tasa de ejemplo: 1 US$ = RD$ 59.2
          (11 oct 2026). Prototipo con datos de ejemplo.
        </span>
      </div>
    </section>
  );
}

function Requirements({ game }: { game: Game }) {
  const cpuMin = game.ramGb <= 2 ? 'Intel Core 2 Duo E6550' : game.ramGb <= 4 ? 'Intel Core i3-6100' : 'Intel Core i3-8100';
  const cpuRec = game.ramGb <= 4 ? 'Intel Core i5-6400' : 'Intel Core i5-8400';
  const gpuMin: Record<GpuLevel, string> = { ninguna: 'Sin GPU dedicada', integrada: 'Intel HD 530 (integrada)', entrada: 'GTX 750 Ti', dedicada: 'GTX 1060' };
  const gpuRec: Record<GpuLevel, string> = { ninguna: 'Intel HD 530 (integrada)', integrada: 'GTX 750 Ti', entrada: 'GTX 1060', dedicada: 'RTX 2060' };
  const rows = [
    ['SO', 'Windows 10 (64 bits)', 'Windows 10 / 11'],
    ['CPU', cpuMin, cpuRec],
    ['RAM', `${game.ramGb} GB`, `${game.ramGb * 2} GB`],
    ['GPU', gpuMin[game.gpu], gpuRec[game.gpu]],
    ['Disco', `${game.diskGb} GB libres`, `${game.diskGb} GB (SSD)`],
  ];
  const best = bestOffer(game);
  return (
    <section>
      <h2 className="h3-title">Requisitos</h2>
      <div className="evidence">
        <span className="tagev">{EVIDENCE_LABEL[game.evidence]}</span>
        <span>Fuente: página oficial de la tienda · revisado {checkedLabel(best.checkedAt, getNow())}</span>
      </div>
      <div className="req">
        <div className="req-row head">
          <span>-</span>
          <span>Mínimos</span>
          <span>Recomendados</span>
        </div>
        {rows.map((r) => (
          <div key={r[0]} className="req-row">
            <span>{r[0]}</span>
            <span>{r[1]}</span>
            <span>{r[2]}</span>
          </div>
        ))}
      </div>
      {game.tested && (
        <div className="tested">
          <span className="tagev">Probado por LowKey</span>
          <br />
          Equipo de prueba: Intel Core i3-8100 · 8 GB RAM · Intel UHD 630 · 1080p, ajustes bajos. Resultado aproximado en nuestro equipo; no generalizable a otras PC.
        </div>
      )}
    </section>
  );
}

function PcChecker({ game }: { game: Game }) {
  const [ram, setRam] = useState(4);
  const [gpu, setGpu] = useState<GpuLevel>('integrada');
  const [disk, setDisk] = useState(10);
  const lacks: string[] = [];
  if (ram < game.ramGb) lacks.push(`RAM (necesitas ${game.ramGb} GB)`);
  if (GPU_RANK[gpu] < GPU_RANK[game.gpu]) lacks.push(`gráfica (necesitas ${GPU_LABEL[game.gpu]})`);
  if (disk < game.diskGb) lacks.push(`espacio en disco (necesitas ${game.diskGb} GB)`);
  const ok = lacks.length === 0;
  return (
    <section className="checker" aria-labelledby="chk-t">
      <div>
        <h2 className="h3-title" id="chk-t">
          ¿Corre en tu PC?
        </h2>
        <p className="sub">Compara tu equipo con los requisitos publicados. No es una prueba de rendimiento.</p>
      </div>
      <div className="fields">
        <label className="field">
          RAM
          <select value={ram} onChange={(e) => setRam(Number(e.target.value))}>
            {[2, 4, 6, 8, 12, 16].map((v) => (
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
            {[5, 10, 20, 50, 100].map((v) => (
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

function BuyBox({ game }: { game: Game }) {
  const { money, country } = useApp();
  const best = bestOffer(game);
  const deal = game.kind === 'deal';
  const free = best.priceDop === 0;
  const avail = availableOffers(game).length;
  const others = availableOffers(game).filter((o) => o !== best);
  const store = STORES[best.store];
  const line = deal ? (avail > 1 ? `Mejor precio entre ${avail} tiendas` : `Precio verificado en ${store.name}`) : game.keep ? 'Lo conservas para siempre' : 'Solo para probar: no se conserva';
  const warn = !deal && !game.keep;
  const now = getNow();
  return (
    <>
      <div className="buybox">
        <Badge game={game} />
        <div className={`big-price${free ? ' free' : ''}`}>
          <PriceText dop={best.priceDop!} regional={best.regional} />
          {best.oldPriceDop ? <span className="old">{money(best.oldPriceDop).text}</span> : null}
          {deal && best.discount ? <span className="disc">-{best.discount}%</span> : null}
        </div>
        <div className="best-line" style={warn ? { color: 'var(--amber)' } : undefined}>
          <Icon name={warn ? 'clock' : 'check'} size={18} />
          {line}
        </div>
        <div className="kv">
          <div><span>Tienda</span><b>{store.name}</b></div>
          <div><span>Región</span><b>{country.name}</b></div>
          <div><span>Moneda</span><b>{country.symbol} ({country.currency})</b></div>
          <div><span>Vigencia</span><b>{best.validUntil ? offerExpiry(best) : 'Sin fecha'}</b></div>
          <div><span>Revisado</span><b>{checkedLabel(best.checkedAt, now)}</b></div>
        </div>
        <a className="btn btn-primary btn-block" href={best.url} target="_blank" rel="noopener noreferrer">
          Ir a {store.name} (tienda oficial) <Icon name="out" size={16} />
        </a>
        <Link prefetch={false} className="btn btn-outline btn-sm btn-block" href="/contacto/">
          <Icon name="alert" size={16} /> Reportar precio o enlace vencido
        </Link>
        <p className="fine">El precio final puede variar en la tienda según tu país. Confirma siempre en el sitio oficial. Prototipo con datos de ejemplo.</p>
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
                  <PriceText dop={o.priceDop!} regional={o.regional} />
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
  const best = bestOffer(game);
  const store = STORES[best.store];
  const deal = game.kind === 'deal';
  useEffect(() => {
    document.body.classList.add('has-sticky');
    return () => document.body.classList.remove('has-sticky');
  }, []);
  return (
    <div className="sticky-buy">
      <div className="p">
        <strong>
          <PriceText dop={best.priceDop!} regional={best.regional} />
        </strong>
        <small>{deal && availableOffers(game).length > 1 ? `Mejor precio · ${store.name}` : game.keep ? 'Lo conservas' : 'Solo para probar'}</small>
      </div>
      <a className="btn btn-primary" href={best.url} target="_blank" rel="noopener noreferrer">
        Ir a {store.name} <Icon name="out" size={16} />
      </a>
    </div>
  );
}

export function GameDetail({ game }: { game: Game }) {
  const deal = game.kind === 'deal';
  const similar = GAMES.filter((x) => x.slug !== game.slug && (x.kind === 'deal') === deal).slice(0, 3);
  const best = bestOffer(game);
  const facts: Array<[string, string]> = [
    ['Launcher', best.store === 'epic' ? 'Epic Games Launcher' : STORES[best.store].name],
    ['Cuenta', 'Requerida (gratis)'],
    ['Anticheat', 'Ninguno'],
    ['Disco', `${game.diskGb} GB`],
    ['Conexión', game.slug === 'neon-drifters' ? 'Solo en línea' : 'Puede jugarse sin conexión'],
    ['Compras dentro del juego', game.kind === 'f2p' || game.slug === 'neon-drifters' ? 'Sí (cosméticos)' : 'No'],
  ];

  return (
    <main className="container">
      <div className="crumbs">
        <Link prefetch={false} href="/">Inicio</Link>
        <span>/</span>
        <Link prefetch={false} href={deal ? '/ofertas/' : '/gratis/'}>{deal ? 'Ofertas' : 'Juegos gratis'}</Link>
        <span>/</span>
        <b>{game.title}</b>
      </div>
      <div className="detail">
        <div className="detail-main">
          <div className="d-head">
            <h1>{game.title}</h1>
            <div className="tags">
              {[game.genre, 'Español', 'Windows', '1 jugador'].map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="art hero-art" style={artStyle(game.art)}>
            <Badge game={game} />
          </div>
          <PriceComparison game={game} />
          <section>
            <h2 className="h3-title">Por qué lo recomendamos</h2>
            <p className="prose">{game.blurb}</p>
            {game.limits.length > 0 && (
              <div className="callout">
                <b>
                  <Icon name="alert" size={16} />
                  Limitaciones que detectamos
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
          <BuyBox game={game} />
        </aside>
      </div>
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
      <StickyBuy game={game} />
    </main>
  );
}

'use client';
// Tarjeta de un juego (listados y carruseles).

import Link from 'next/link';
import type { CSSProperties } from 'react';
import { EVIDENCE_LABEL, STORES } from '@/content/catalog';
import { checkedLabel, expiryLabel, expiryTone } from '@/lib/dates';
import { GPU_LABEL, bestOffer, formatGb, isOfferStale } from '@/lib/games';
import { summaryFromLow } from '@/lib/history';
import { formatUsd } from '@/lib/money';
import type { Game } from '@/lib/types';
import { GameImage } from './GameImage';
import { Icon } from './Icon';
import { LowTag } from './PriceHistory';
import { useApp } from './Providers';

const BADGE_TEXT: Record<string, string> = {
  perm: 'Gratis para siempre',
  temp: 'Gratis por tiempo limitado',
  wk: 'Fin de semana gratis',
  f2p: 'Gratis para jugar',
};

export function artStyle(art: [string, string]): CSSProperties {
  return { '--a': art[0], '--b': art[1] } as CSSProperties;
}

export function Badge({ game }: { game: Game }) {
  const { now } = useApp();
  const best = bestOffer(game, now);
  const text = game.kind === 'deal' ? `Oferta · -${best.discount ?? 0}%` : BADGE_TEXT[game.kind];
  return <span className={`badge badge-${game.kind}`}>{text}</span>;
}

/** Fila con el reloj y la fecha de vencimiento (o "Sin fecha"). */
export function ExpiryRow({ game }: { game: Game }) {
  const { now } = useApp();
  const best = bestOffer(game, now);
  const weekend = game.kind === 'wk';
  const tone = expiryTone(best.validUntil, weekend);
  const label = expiryLabel(best.validUntil, now, { weekend, noDate: game.kind === 'deal' ? 'Sin fecha' : 'Sin fecha de vencimiento' });
  return (
    <div className={`row-i exp-${tone}`}>
      <Icon name="clock" size={16} />
      <span>{label}</span>
    </div>
  );
}

export function GameCard({ game }: { game: Game }) {
  const { money, country, now, lowOf } = useApp();
  const best = bestOffer(game, now);
  const price = money(best.priceCents!, best.regional);
  const free = best.priceCents === 0;
  const href = `/juego/${game.slug}/`;
  // Solo las compras tienen historial que comparar; el mínimo se calcula con el precio de hoy en dólares.
  const low = game.kind === 'deal' && best.currency === 'USD' ? lowOf(game.slug) : undefined;
  const lowSummary = low ? summaryFromLow(low, best.priceCents!, now.getTime()) : null;

  return (
    <article className="card">
      <Link prefetch={false} className="art" href={href} style={artStyle(game.art)} aria-label={`Ver ${game.title}`}>
        <GameImage game={game} decorative />
        <Badge game={game} />
      </Link>
      <div className="card-body">
        <h3>
          <Link prefetch={false} href={href}>
            {game.title}
          </Link>
        </h3>
        <p className="meta">
          <b>{STORES[best.store].name}</b> · {country.code} · {country.symbol}
        </p>
        <div className="row-i">
          <Icon name="chip" size={16} />
          <span>
            RAM {formatGb(game.ramGb)} · {GPU_LABEL[game.gpu]}
          </span>
        </div>
        <ExpiryRow game={game} />
        <LowTag summary={lowSummary} />
        <div className="price-row">
          <span className={`price${free ? ' free' : ''}`} title={free ? undefined : `Precio en la tienda de EE. UU.: ${formatUsd(best.priceCents!)}`}>
            {price.approx && (
              <span className="approx" title="Conversión aproximada con la tasa del día de la verificación">
                ≈
              </span>
            )}
            {price.text}
            {best.oldPriceCents ? <span className="old">{money(best.oldPriceCents).text}</span> : null}
          </span>
          {game.kind === 'deal' ? (
            best.discount ? <span className="disc">-{best.discount}%</span> : null
          ) : game.kind === 'f2p' ? (
            game.purchases ? (
              <span className="keep no">
                <Icon name="info" size={14} />
                Con compras opcionales
              </span>
            ) : null
          ) : (
            <span className={`keep ${game.keep ? 'yes' : 'no'}`}>
              <Icon name={game.keep ? 'check' : 'clock'} size={14} />
              {game.keep ? 'Lo conservas' : 'Solo para probar'}
            </span>
          )}
        </div>
        <Link prefetch={false} className="btn btn-outline btn-sm btn-block" href={href}>
          Ver detalles <Icon name="arrow" size={16} />
        </Link>
        <p className="fine">
          Revisado {checkedLabel(best.checkedAt, now)} · {EVIDENCE_LABEL[game.evidence]}
          {isOfferStale(best, now) && (
            <span className="stale-flag" title="Hace más de 48 horas que no se verifica este precio">
              <Icon name="alert" size={12} /> No verificado recientemente
            </span>
          )}
        </p>
      </div>
    </article>
  );
}

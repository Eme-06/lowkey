'use client';

import Link from 'next/link';
import type { CSSProperties } from 'react';
import { EVIDENCE_LABEL, STORES } from '@/content/catalog';
import { checkedLabel, expiryLabel, expiryTone, getNow } from '@/lib/dates';
import { GPU_LABEL, bestOffer } from '@/lib/games';
import type { Game } from '@/lib/types';
import { Icon } from './Icon';
import { useApp } from './Providers';

const BADGE_TEXT: Record<string, string> = {
  perm: 'Gratis para siempre',
  temp: 'Gratis por tiempo limitado',
  wk: 'Fin de semana gratis',
  f2p: 'Free-to-play',
};

export function artStyle(art: [string, string]): CSSProperties {
  return { '--a': art[0], '--b': art[1] } as CSSProperties;
}

export function Badge({ game }: { game: Game }) {
  const best = bestOffer(game);
  const text = game.kind === 'deal' ? `${game.isNew ? 'Nuevo' : 'Oferta'} · -${best.discount ?? 0}%` : BADGE_TEXT[game.kind];
  return <span className={`badge badge-${game.isNew ? 'new' : game.kind}`}>{text}</span>;
}

/** Fila con el reloj y la fecha de vencimiento (o "Sin fecha"). */
export function ExpiryRow({ game }: { game: Game }) {
  const best = bestOffer(game);
  const weekend = game.kind === 'wk';
  const tone = expiryTone(best.validUntil, weekend);
  const label = expiryLabel(best.validUntil, getNow(), { weekend, noDate: game.kind === 'deal' ? 'Sin fecha' : undefined });
  return (
    <div className={`row-i exp-${tone}`}>
      <Icon name="clock" size={16} />
      <span>{label}</span>
    </div>
  );
}

export function GameCard({ game }: { game: Game }) {
  const { money, country } = useApp();
  const best = bestOffer(game);
  const price = money(best.priceDop!, best.regional);
  const free = best.priceDop === 0;
  const href = `/juego/${game.slug}/`;

  return (
    <article className="card">
      <Link prefetch={false} className="art" href={href} style={artStyle(game.art)} aria-label={`Ver ${game.title}`}>
        <Badge game={game} />
      </Link>
      <div className="card-body">
        <h3>
          <Link prefetch={false} href={href}>{game.title}</Link>
        </h3>
        <p className="meta">
          <b>{STORES[best.store].name}</b> · {country.code} · {country.symbol}
        </p>
        <div className="row-i">
          <Icon name="chip" size={16} />
          <span>
            RAM {game.ramGb} GB · {GPU_LABEL[game.gpu]}
          </span>
        </div>
        <ExpiryRow game={game} />
        <div className="price-row">
          <span className={`price${free ? ' free' : ''}`}>
            {price.approx && (
              <span className="approx" title="Conversión aproximada con tasa de ejemplo">
                ≈
              </span>
            )}
            {price.text}
            {best.oldPriceDop ? <span className="old">{money(best.oldPriceDop).text}</span> : null}
          </span>
          {game.kind === 'deal' ? (
            best.discount ? <span className="disc">-{best.discount}%</span> : null
          ) : (
            <span className={`keep ${game.keep ? 'yes' : 'no'}`}>
              <Icon name={game.keep ? 'check' : 'clock'} size={14} />
              {game.keep ? 'Lo conservas' : 'Solo para probar'}
            </span>
          )}
        </div>
        <Link prefetch={false} className="btn btn-outline btn-sm btn-block" href={href}>
          Ver y comparar <Icon name="arrow" size={16} />
        </Link>
        <p className="fine">
          Revisado {checkedLabel(best.checkedAt, getNow())} · {EVIDENCE_LABEL[game.evidence]}
        </p>
      </div>
    </article>
  );
}

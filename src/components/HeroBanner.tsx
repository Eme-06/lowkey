'use client';
// Banner superior con ofertas destacadas.

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BANNERS, STORES } from '@/content/catalog';
import { expiryLabel } from '@/lib/dates';
import { GPU_LABEL, bestOffer, formatGb, hasActiveOffer } from '@/lib/games';
import type { Banner, Game } from '@/lib/types';
import { artStyle } from './GameCard';
import { GameImage } from './GameImage';
import { Icon } from './Icon';
import { useApp } from './Providers';

type Slide = { banner: Banner; game: Game };

/** Banner superior con las ofertas más destacadas. Se mueve solo, se pausa con el mouse o el teclado. */
export function HeroBanner() {
  const { money, now, getGame } = useApp();
  const slides: Slide[] = BANNERS.map((b) => ({ banner: b, game: getGame(b.slug) }))
    .filter((s): s is Slide => !!s.game && hasActiveOffer(s.game, now));
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const touchX = useRef(0);
  const n = slides.length;

  useEffect(() => {
    setReduceMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  const go = useCallback((i: number) => setIdx(n ? (i + n) % n : 0), [n]);

  useEffect(() => {
    if (reduceMotion || paused || hover || n < 2) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % n), 6500);
    return () => clearInterval(t);
  }, [reduceMotion, paused, hover, n]);

  if (!n) return null;
  const current = Math.min(idx, n - 1);

  return (
    <section className="banner" aria-label="Ofertas destacadas">
      <div className="container">
        <div
          className="slides"
          role="region"
          aria-roledescription="carrusel"
          aria-label="Ofertas destacadas"
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            const d = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(d) > 40) go(current + (d < 0 ? 1 : -1));
          }}
        >
          {slides.map(({ banner, game }, i) => {
            const best = bestOffer(game, now);
            const free = best.priceCents === 0;
            const price = money(best.priceCents!, best.regional);
            const active = i === current;
            return (
              <article
                key={banner.slug}
                className={`slide art${active ? ' on' : ''}`}
                style={artStyle(game.art)}
                role="group"
                aria-roledescription="diapositiva"
                aria-label={`${i + 1} de ${n}`}
                aria-hidden={!active}
              >
                <GameImage game={game} decorative eager />
                <div className="slide-body">
                  <span className="slide-tag">
                    {banner.tag}
                    {game.kind === 'deal' && best.discount ? ` · -${best.discount}%` : ''}
                  </span>
                  <h2>{game.title}</h2>
                  <p>{banner.line}</p>
                  <div className="facts">
                    <span>
                      <Icon name="chip" size={16} />
                      RAM {formatGb(game.ramGb)} · {GPU_LABEL[game.gpu]}
                    </span>
                    <span>
                      <Icon name="check" size={16} />
                      {STORES[best.store].name}
                    </span>
                    {best.validUntil && (
                      <span>
                        <Icon name="clock" size={16} />
                        {expiryLabel(best.validUntil, now)}
                      </span>
                    )}
                  </div>
                  <div className="slide-buy">
                    <span className="big-price">
                      {price.approx && <span className="approx">≈</span>}
                      {price.text}
                      {best.oldPriceCents ? <span className="old">{money(best.oldPriceCents).text}</span> : null}
                    </span>
                    {game.kind === 'deal' && best.discount ? <span className="disc">-{best.discount}%</span> : null}
                  </div>
                  <div className="slide-cta">
                    <Link prefetch={false} className="btn btn-primary" href={`/juego/${game.slug}/`} tabIndex={active ? 0 : -1}>
                      {free ? 'Ver juego' : 'Ver oferta'} <Icon name="arrow" size={16} />
                    </Link>
                    <Link prefetch={false} className="btn btn-ghost" href={free ? '/gratis/' : '/ofertas/'} tabIndex={active ? 0 : -1}>
                      {free ? 'Ver todos los gratis' : 'Ver todas las ofertas'}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
          {n > 1 && (
            <>
              <button type="button" className="b-arrow b-prev" aria-label="Anterior" onClick={() => go(current - 1)}>
                <Icon name="left" size={22} />
              </button>
              <button type="button" className="b-arrow b-next" aria-label="Siguiente" onClick={() => go(current + 1)}>
                <Icon name="right" size={22} />
              </button>
              <div className="banner-ctrl">
                <div className="dots">
                  {slides.map((s, i) => (
                    <button key={s.banner.slug} type="button" className="dot" aria-label={`Ir a la diapositiva ${i + 1}`} aria-current={i === current} onClick={() => go(i)} />
                  ))}
                </div>
                <button type="button" className="b-pause" aria-label={`${paused ? 'Reanudar' : 'Pausar'} carrusel`} onClick={() => setPaused((p) => !p)}>
                  <Icon name={paused ? 'play' : 'pause'} size={14} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

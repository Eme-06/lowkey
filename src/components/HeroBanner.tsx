'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BANNERS, STORES } from '@/content/catalog';
import { getGame } from '@/content/games';
import { GPU_LABEL, bestOffer } from '@/lib/games';
import type { Game } from '@/lib/types';
import { artStyle } from './GameCard';
import { Icon } from './Icon';
import { useApp } from './Providers';

const SLIDES = BANNERS.map((b) => ({ banner: b, game: getGame(b.slug) })).filter((s): s is { banner: (typeof BANNERS)[number]; game: Game } => !!s.game);

/** Banner superior con novedades y superofertas. Se mueve solo, se pausa con el mouse o el teclado. */
export function HeroBanner() {
  const { money } = useApp();
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const touchX = useRef(0);
  const n = SLIDES.length;

  useEffect(() => {
    setReduceMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  const go = useCallback((i: number) => setIdx((i + n) % n), [n]);

  useEffect(() => {
    if (reduceMotion || paused || hover) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % n), 6500);
    return () => clearInterval(t);
  }, [reduceMotion, paused, hover, n]);

  return (
    <section className="banner" aria-label="Novedades y superofertas">
      <div className="container">
        <div
          className="slides"
          role="region"
          aria-roledescription="carrusel"
          aria-label="Novedades y superofertas"
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            const d = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(d) > 40) go(idx + (d < 0 ? 1 : -1));
          }}
        >
          {SLIDES.map(({ banner, game }, i) => {
            const best = bestOffer(game);
            const free = best.priceDop === 0;
            const price = money(best.priceDop!, best.regional);
            const active = i === idx;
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
                <div className="slide-body">
                  <span className="slide-tag">{banner.tag}</span>
                  <h2>{game.title}</h2>
                  <p>{banner.line}</p>
                  <div className="facts">
                    <span>
                      <Icon name="chip" size={16} />
                      RAM {game.ramGb} GB · {GPU_LABEL[game.gpu]}
                    </span>
                    <span>
                      <Icon name="check" size={16} />
                      {STORES[best.store].name}
                    </span>
                  </div>
                  <div className="slide-buy">
                    <span className="big-price">
                      {price.approx && <span className="approx">≈</span>}
                      {price.text}
                      {best.oldPriceDop ? <span className="old">{money(best.oldPriceDop).text}</span> : null}
                    </span>
                    {game.kind === 'deal' && best.discount ? <span className="disc">-{best.discount}%</span> : null}
                  </div>
                  <div className="slide-cta">
                    <Link prefetch={false} className="btn btn-primary" href={`/juego/${game.slug}/`} tabIndex={active ? 0 : -1}>
                      {free ? 'Reclamar' : 'Ver juego'} <Icon name="arrow" size={16} />
                    </Link>
                    <Link prefetch={false} className="btn btn-ghost" href={free ? '/gratis/' : '/ofertas/'} tabIndex={active ? 0 : -1}>
                      {free ? 'Ver todos los gratis' : 'Ver todas las ofertas'}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
          <button type="button" className="b-arrow b-prev" aria-label="Anterior" onClick={() => go(idx - 1)}>
            <Icon name="left" size={22} />
          </button>
          <button type="button" className="b-arrow b-next" aria-label="Siguiente" onClick={() => go(idx + 1)}>
            <Icon name="right" size={22} />
          </button>
          <div className="banner-ctrl">
            <div className="dots">
              {SLIDES.map((s, i) => (
                <button key={s.banner.slug} type="button" className="dot" aria-label={`Ir a la diapositiva ${i + 1}`} aria-current={i === idx} onClick={() => go(i)} />
              ))}
            </div>
            <button type="button" className="b-pause" aria-label={`${paused ? 'Reanudar' : 'Pausar'} carrusel`} onClick={() => setPaused((p) => !p)}>
              <Icon name={paused ? 'play' : 'pause'} size={14} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

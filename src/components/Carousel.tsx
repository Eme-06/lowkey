'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './Icon';

interface Props {
  id: string;
  title: string;
  subtitle: string;
  seeAllHref: string;
  /** Contenido opcional entre el encabezado y las tarjetas (por ejemplo, pestañas). */
  controls?: ReactNode;
  children: ReactNode;
}

/** Sección con encabezado, enlace "Ver todo" y un carrusel horizontal con flechas. */
export function CarouselSection({ id, title, subtitle, seeAllHref, controls, children }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const update = useCallback(() => {
    const t = trackRef.current;
    if (!t) return;
    setCanPrev(t.scrollLeft > 4);
    setCanNext(t.scrollLeft + t.clientWidth < t.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [update, children]);

  const scroll = (dir: 1 | -1) => {
    const t = trackRef.current;
    if (t) t.scrollBy({ left: dir * Math.max(240, t.clientWidth * 0.9), behavior: 'smooth' });
  };

  return (
    <section className="section" id={id} style={{ paddingTop: 8 }}>
      <div className="container">
        <div className="section-head">
          <div>
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
          <div className="sec-actions">
            <Link prefetch={false} className="see-all" href={seeAllHref}>
              Ver todo <Icon name="arrow" size={16} />
            </Link>
            <button type="button" className="arrow-btn" aria-label="Anterior" disabled={!canPrev} onClick={() => scroll(-1)}>
              <Icon name="left" size={20} />
            </button>
            <button type="button" className="arrow-btn" aria-label="Siguiente" disabled={!canNext} onClick={() => scroll(1)}>
              <Icon name="right" size={20} />
            </button>
          </div>
        </div>
        {controls}
        <div className="track" ref={trackRef} onScroll={update}>
          {children}
        </div>
      </div>
    </section>
  );
}

/** Tarjeta final del carrusel que lleva a la lista completa. */
export function SeeAllCard({ href, title, subtitle }: { href: string; title: string; subtitle: string }) {
  return (
    <Link prefetch={false} className="see-all-card" href={href}>
      <span className="circle">
        <Icon name="arrow" size={26} />
      </span>
      <b>{title}</b>
      <span>{subtitle}</span>
    </Link>
  );
}

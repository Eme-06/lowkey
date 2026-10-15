'use client';
// Buscador de juegos con sugerencias. Se usa en la cabecera (todas las páginas) y en la portada.
//
//  · Escribe y aparecen hasta 8 sugerencias con portada, género y precio; Enter abre la página de resultados completa.
//  · Teclado: ↑/↓ recorren las sugerencias, Enter abre la elegida, Esc cierra.
//  · En la portada, si solo se escribe un número ("4" o "8 GB") se entiende como la RAM del PC, como antes.
//
// La búsqueda en sí (sin acentos, por nombre o género, por relevancia) vive en src/lib/search.ts.

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { bestOffer } from '@/lib/games';
import { parseRam, searchGames, withOffers } from '@/lib/search';
import type { Game } from '@/lib/types';
import { artStyle } from './GameCard';
import { GameImage } from './GameImage';
import { Icon } from './Icon';
import { useApp } from './Providers';

const MAX_SUGGESTIONS = 8;

interface Props {
  variant: 'header' | 'hero';
  placeholder: string;
  /** Texto con el que arranca (la página de resultados lo rellena con lo que se buscó). */
  initialQuery?: string;
  /** Solo en la portada: si se escribe un número solo, se llama a esto en lugar de buscar. */
  onRam?: (gb: number) => void;
  /** Se llama al abrir un resultado (por ejemplo, para cerrar el panel del móvil). */
  onNavigate?: () => void;
  autoFocus?: boolean;
}

type Option = { key: string; href?: string; run?: () => void };

export function GameSearch({ variant, placeholder, initialQuery = '', onRam, onNavigate, autoFocus }: Props) {
  const router = useRouter();
  const { games, money, now } = useApp();
  const uid = useId();
  const inputId = `${uid}-input`;
  const listId = `${uid}-list`;
  const optId = (i: number) => `${uid}-opt-${i}`;

  const [q, setQ] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const trimmed = q.trim();
  const ram = onRam ? parseRam(q) : null;
  const all = useMemo(() => (ram === null ? searchGames(withOffers(games), q) : []), [games, q, ram]);
  const shown = all.slice(0, MAX_SUGGESTIONS);
  const allHref = `/buscar/?q=${encodeURIComponent(trimmed)}`;

  // Opciones que se pueden recorrer con el teclado, en el orden en que se ven.
  const options: Option[] = useMemo(() => {
    if (ram !== null && onRam) return [{ key: 'ram', run: () => onRam(ram) }];
    const list: Option[] = shown.map((g) => ({ key: g.slug, href: `/juego/${g.slug}/` }));
    if (all.length > shown.length) list.push({ key: 'more', href: allHref });
    return list;
  }, [ram, onRam, shown, all.length, allHref]);

  const close = () => {
    setOpen(false);
    setActive(-1);
    onNavigate?.();
  };

  const choose = (o: Option) => {
    close();
    if (o.run) o.run();
    else if (o.href) router.push(o.href);
  };

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  useEffect(() => {
    if (autoFocus) input.current?.focus();
  }, [autoFocus]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    if (active >= 0 && active < options.length) return choose(options[active]);
    if (ram !== null) return options[0] && choose(options[0]);
    if (all.length === 1) return choose({ key: all[0].slug, href: `/juego/${all[0].slug}/` });
    choose({ key: 'all', href: allHref }); // varias coincidencias (o ninguna: la página lo explica)
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!options.length) return;
      e.preventDefault();
      setOpen(true);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((a) => (a < 0 ? (step === 1 ? 0 : options.length - 1) : (a + step + options.length) % options.length));
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    }
  };

  /** "US$ 4.99" o "Gratis". Los juegos sin ninguna oferta ya se descartaron al buscar (`withOffers`). */
  const priceLabel = (g: Game) => {
    const best = bestOffer(g, now);
    if (best.priceCents === 0) return 'Gratis';
    const m = money(best.priceCents!, best.regional);
    return `${m.approx ? '≈ ' : ''}${m.text}`;
  };

  const showPanel = open && trimmed !== '';
  const hasOptions = options.length > 0;
  const status = ram !== null ? '' : trimmed ? `${all.length} ${all.length === 1 ? 'resultado' : 'resultados'}` : '';

  return (
    <div ref={root} className={`gs gs-${variant}`}>
      <form className={variant === 'hero' ? 'searchbar' : 'gs-form'} role="search" onSubmit={onSubmit}>
        <Icon name="search" size={variant === 'hero' ? 20 : 16} />
        <label className="sr-only" htmlFor={inputId}>
          Buscar un juego por nombre o género
        </label>
        <input
          ref={input}
          id={inputId}
          type="search"
          role="combobox"
          aria-expanded={showPanel && hasOptions}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showPanel && active >= 0 ? optId(active) : undefined}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        {variant === 'hero' && (
          <button className="btn btn-primary" type="submit">
            Buscar
          </button>
        )}
      </form>
      <div className="sr-only" aria-live="polite">
        {status}
      </div>

      {showPanel && (
        <div className="gs-panel">
          {ram !== null && onRam ? (
            <div id={listId} role="listbox" aria-label="Sugerencias">
              <button type="button" role="option" id={optId(0)} aria-selected={active === 0} className={`gs-opt${active === 0 ? ' on' : ''}`} onClick={() => choose(options[0])}>
                <span className="gs-chip">
                  <Icon name="chip" size={20} />
                </span>
                <span className="gs-txt">
                  <b>Ver juegos para una PC con {ram} GB de RAM</b>
                  <small>O sigue escribiendo para buscar un juego por nombre</small>
                </span>
              </button>
            </div>
          ) : hasOptions ? (
            <div id={listId} role="listbox" aria-label="Resultados">
              {shown.map((g, i) => (
                <Link
                  prefetch={false}
                  key={g.slug}
                  id={optId(i)}
                  role="option"
                  aria-selected={active === i}
                  href={`/juego/${g.slug}/`}
                  className={`gs-opt${active === i ? ' on' : ''}`}
                  onClick={close}
                  onMouseEnter={() => setActive(i)}
                >
                  <span className="art gs-thumb" style={artStyle(g.art)}>
                    <GameImage game={g} decorative />
                  </span>
                  <span className="gs-txt">
                    <b>{g.title}</b>
                    <small>
                      {g.genre} · {priceLabel(g)}
                    </small>
                  </span>
                </Link>
              ))}
              {all.length > shown.length && (
                <Link
                  prefetch={false}
                  id={optId(shown.length)}
                  role="option"
                  aria-selected={active === shown.length}
                  href={allHref}
                  className={`gs-opt gs-more${active === shown.length ? ' on' : ''}`}
                  onClick={close}
                  onMouseEnter={() => setActive(shown.length)}
                >
                  Ver los {all.length} resultados <Icon name="arrow" size={16} />
                </Link>
              )}
            </div>
          ) : (
            <p className="gs-empty" role="status">
              No encontramos “{trimmed}”. Prueba con otro nombre o con un género (por ejemplo, plataformas o acción).
            </p>
          )}
        </div>
      )}
    </div>
  );
}

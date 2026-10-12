'use client';
// Secciones interactivas de la portada.

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { TIERS } from '@/content/catalog';
import { GAMES } from '@/content/games';
import { DATA_AS_OF, daysLeft, formatDay } from '@/lib/dates';
import { gamesForMode, tierGames } from '@/lib/filters';
import { GPU_RANK, bestOffer } from '@/lib/games';
import type { Game, GameKind } from '@/lib/types';
import { CarouselSection, SeeAllCard } from './Carousel';
import { GameCard } from './GameCard';
import { Icon } from './Icon';
import { useApp } from './Providers';

const KIND_LABEL: Partial<Record<GameKind, string>> = { f2p: 'Gratis para jugar', perm: 'Para siempre', temp: 'Temporal', wk: 'Fin de semana' };
const DEFAULT_CAP_USD = 10;

/** Portada: eslogan, buscador por RAM, niveles de PC y carruseles de gratis, ofertas que terminan pronto y ofertas baratas. */
export function HomeSections() {
  const router = useRouter();
  const { money, now } = useApp();
  const fmt = (usd: number) => {
    const m = money(usd * 100);
    return `${m.approx ? '≈' : ''}${m.text}`;
  };

  const [tab, setTab] = useState<'all' | GameKind>('all');
  const [ram, setRam] = useState<number | null>(null);
  const [noGpu, setNoGpu] = useState(false);
  const [maxUsd, setMaxUsd] = useState<number | null>(null);
  const [ramText, setRamText] = useState('');

  const passes = (g: Game) => (ram == null || g.ramGb <= ram) && (!noGpu || GPU_RANK[g.gpu] <= GPU_RANK.integrada);
  const freeAll = gamesForMode(GAMES, 'free', now);
  const dealsAll = gamesForMode(GAMES, 'deals', now);
  const pcAll = gamesForMode(GAMES, 'pc', now);

  const freeKinds = Array.from(new Set(freeAll.map((g) => g.kind)));
  const free = freeAll.filter((g) => (tab === 'all' || g.kind === tab) && passes(g)).sort((a, b) => a.ramGb - b.ramGb);
  const days = (g: Game) => daysLeft(bestOffer(g, now).validUntil, now) ?? Number.POSITIVE_INFINITY;
  const ending = dealsAll.filter(passes).sort((a, b) => days(a) - days(b) || a.title.localeCompare(b.title, 'es')).slice(0, 8);
  const cap = maxUsd ?? DEFAULT_CAP_USD;
  const deals = dealsAll
    .filter((g) => bestOffer(g, now).priceCents! <= cap * 100 && passes(g))
    .sort((a, b) => (bestOffer(b, now).discount ?? 0) - (bestOffer(a, now).discount ?? 0));

  const filterNote = [ram != null ? `hasta ${ram} GB de RAM` : '', noGpu ? 'sin GPU dedicada' : ''].filter(Boolean).join(' · ');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const n = parseInt(ramText, 10);
    if (Number.isFinite(n) && n > 0) {
      router.push(`/pc-modesta/?nivel=${n <= 4 ? 'muy-basica' : n <= 8 ? 'basica' : 'intermedia'}`);
      return;
    }
    setRam(null);
  };

  const dealsHref = `/ofertas/?max=${cap}`;

  return (
    <>
      <section className="hero-lite" id="buscar">
        <div className="container">
          <span className="eyebrow">Precios verificados a mano el {formatDay(DATA_AS_OF)}</span>
          <h1>
            Grandes juegos, <em>pequeños presupuestos</em>
          </h1>
          <p className="lead">
            Juegos gratis y ofertas que corren en PCs modestas, con los requisitos que publica la tienda, la fecha de revisión y el precio en tu moneda.
          </p>
          <form className="searchbar" role="search" onSubmit={onSubmit}>
            <Icon name="search" size={20} />
            <label className="sr-only" htmlFor="ram-input">
              Cuánta RAM tiene tu PC, en GB
            </label>
            <input id="ram-input" type="text" inputMode="numeric" placeholder="¿Cuánta RAM tiene tu PC? Ej. 4 GB" autoComplete="off" value={ramText} onChange={(e) => setRamText(e.target.value)} />
            <button className="btn btn-primary" type="submit">
              Buscar
            </button>
          </form>
          <div className="chips scroll">
            <button type="button" className="chip" aria-pressed={ram === 4} onClick={() => setRam(ram === 4 ? null : 4)}>
              4 GB de RAM
            </button>
            <button type="button" className="chip" aria-pressed={noGpu} onClick={() => setNoGpu(!noGpu)}>
              Sin GPU dedicada
            </button>
            <Link prefetch={false} className="chip" href="/gratis/">
              Gratis
            </Link>
            <button type="button" className="chip" aria-pressed={maxUsd === 5} onClick={() => setMaxUsd(maxUsd === 5 ? null : 5)}>
              Bajo {fmt(5)}
            </button>
          </div>
        </div>
      </section>

      <section className="section" id="pc">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>¿Qué tan modesta es tu PC?</h2>
              <p>Elige tu nivel y mira todo lo que puede correr. Los mínimos publicados no garantizan FPS.</p>
            </div>
          </div>
          <div className="tier-grid">
            {TIERS.map((t) => (
              <Link prefetch={false} key={t.id} className="tier" href={`/pc-modesta/?nivel=${t.id}`}>
                <span className="ib">
                  <Icon name="chip" size={22} />
                </span>
                <h3>{t.name}</h3>
                <p>{t.description}</p>
                <span className="count">
                  Ver {tierGames(pcAll, t).length} juegos <Icon name="arrow" size={16} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CarouselSection
        id="gratis"
        title="Gratis ahora"
        subtitle={filterNote ? `Mostrando ${free.length} juego${free.length === 1 ? '' : 's'} · ${filterNote}` : 'Juegos gratis para jugar, con sus compras opcionales a la vista.'}
        seeAllHref="/gratis/"
        controls={
          freeKinds.length > 1 ? (
            <div className="tabs" role="tablist" aria-label="Tipo de gratuidad" style={{ marginBottom: 18 }}>
              <button type="button" className="chip" role="tab" aria-pressed={tab === 'all'} onClick={() => setTab('all')}>
                Todos
              </button>
              {freeKinds.map((k) => (
                <button key={k} type="button" className="chip" role="tab" aria-pressed={tab === k} onClick={() => setTab(k)}>
                  {KIND_LABEL[k]}
                </button>
              ))}
            </div>
          ) : undefined
        }
      >
        {free.length ? (
          <>
            {free.map((g) => (
              <GameCard key={g.slug} game={g} />
            ))}
            <SeeAllCard href="/gratis/" title="Ver todo" subtitle={`${freeAll.length} juegos gratis`} />
          </>
        ) : (
          <p className="empty" style={{ flex: 1 }}>
            No hay juegos gratis con esos filtros todavía. Prueba con más RAM o quita un filtro.
          </p>
        )}
      </CarouselSection>

      <CarouselSection id="terminan-pronto" title="Terminan pronto" subtitle="Las ofertas que vencen antes. Revisa la fecha en cada tarjeta." seeAllHref="/ofertas/?orden=vence">
        {ending.length ? (
          <>
            {ending.map((g) => (
              <GameCard key={g.slug} game={g} />
            ))}
            <SeeAllCard href="/ofertas/?orden=vence" title="Ver todo" subtitle={`${dealsAll.length} ofertas`} />
          </>
        ) : (
          <p className="empty" style={{ flex: 1 }}>
            No hay ofertas con esos filtros.
          </p>
        )}
      </CarouselSection>

      <CarouselSection id="ofertas" title={`Ofertas bajo ${fmt(cap)}`} subtitle="Descuento comprobado, tienda y vigencia a la vista." seeAllHref={dealsHref}>
        {deals.length ? (
          <>
            {deals.map((g) => (
              <GameCard key={g.slug} game={g} />
            ))}
            <SeeAllCard href={dealsHref} title="Ver todo" subtitle="más ofertas con filtros" />
          </>
        ) : (
          <p className="empty" style={{ flex: 1 }}>
            No hay ofertas con esos filtros todavía.
          </p>
        )}
      </CarouselSection>
    </>
  );
}

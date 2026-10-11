'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { TIERS } from '@/content/catalog';
import { GAMES } from '@/content/games';
import { getNow } from '@/lib/dates';
import { GPU_RANK, bestOffer } from '@/lib/games';
import { tierGames } from '@/lib/filters';
import type { Game } from '@/lib/types';
import { CarouselSection, SeeAllCard } from './Carousel';
import { GameCard } from './GameCard';
import { Icon } from './Icon';
import { useApp } from './Providers';

type FreeTab = 'all' | 'perm' | 'temp' | 'wk';
const TABS: Array<[FreeTab, string]> = [
  ['all', 'Todos'],
  ['perm', 'Para siempre'],
  ['temp', 'Temporal'],
  ['wk', 'Fin de semana'],
];
const DAY = 86_400_000;

/** Portada: eslogan, buscador por RAM, niveles de PC y carruseles de gratis, novedades y ofertas. */
export function HomeSections() {
  const router = useRouter();
  const { money } = useApp();
  const now = getNow();

  const [tab, setTab] = useState<FreeTab>('all');
  const [ram, setRam] = useState<number | null>(null);
  const [noGpu, setNoGpu] = useState(false);
  const [maxDop, setMaxDop] = useState<number | null>(null);
  const [ramText, setRamText] = useState('');

  const passes = (g: Game) => (ram == null || g.ramGb <= ram) && (!noGpu || GPU_RANK[g.gpu] <= GPU_RANK.integrada);
  const freeAll = GAMES.filter((g) => g.kind !== 'deal');
  const dealsAll = GAMES.filter((g) => g.kind === 'deal');

  const free = freeAll.filter((g) => (tab === 'all' || g.kind === tab) && passes(g));
  const fresh = dealsAll
    .filter((g) => Math.floor((now.getTime() - Date.parse(g.addedAt)) / DAY) <= 2 && passes(g))
    .sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt) || (bestOffer(b).discount ?? 0) - (bestOffer(a).discount ?? 0));
  const cap = maxDop ?? 500;
  const deals = dealsAll
    .filter((g) => bestOffer(g).priceDop! <= cap && passes(g))
    .sort((a, b) => (bestOffer(b).discount ?? 0) - (bestOffer(a).discount ?? 0));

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

  const dealsHref = `/ofertas/?max=${maxDop ?? 500}`;

  return (
    <>
      <section className="hero-lite" id="buscar">
        <div className="container">
          <span className="eyebrow">Octubre 2026 · Precios verificados a mano</span>
          <h1>
            Grandes juegos, <em>pequeños presupuestos</em>
          </h1>
          <p className="lead">
            Juegos gratis para conservar, promociones por tiempo limitado y ofertas que se ajustan a tu presupuesto. Consulta los
            requisitos, la región y la moneda de cada oferta.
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
            <button type="button" className="chip" aria-pressed={maxDop === 300} onClick={() => setMaxDop(maxDop === 300 ? null : 300)}>
              Bajo {money(300).text}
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
                  Ver {tierGames(GAMES, t).length} juegos <Icon name="arrow" size={16} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CarouselSection
        id="gratis"
        title="Gratis ahora"
        subtitle={filterNote ? `Mostrando ${free.length} juego${free.length === 1 ? '' : 's'} · ${filterNote}` : 'Distinguimos lo que conservas de lo que solo puedes probar.'}
        seeAllHref="/gratis/"
        controls={
          <div className="tabs" role="tablist" aria-label="Tipo de gratuidad" style={{ marginBottom: 18 }}>
            {TABS.map(([id, label]) => (
              <button key={id} type="button" className="chip" role="tab" aria-pressed={tab === id} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </div>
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

      <CarouselSection id="novedades" title="Novedades y recién publicadas" subtitle="Lanzamientos nuevos y ofertas que acaban de salir." seeAllHref="/ofertas/?orden=nuevos">
        {fresh.length ? (
          <>
            {fresh.map((g) => (
              <GameCard key={g.slug} game={g} />
            ))}
            <SeeAllCard href="/ofertas/?orden=nuevos" title="Ver todo" subtitle={`${dealsAll.length} ofertas`} />
          </>
        ) : (
          <p className="empty" style={{ flex: 1 }}>
            No hay novedades con esos filtros.
          </p>
        )}
      </CarouselSection>

      <CarouselSection id="ofertas" title={`Ofertas bajo ${money(cap).text}`} subtitle="Descuento comprobado, tienda y vigencia a la vista." seeAllHref={dealsHref}>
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

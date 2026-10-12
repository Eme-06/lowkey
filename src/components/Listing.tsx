'use client';
// Listado con filtros (ofertas, gratis y PC modesta).

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { STORES, TIERS } from '@/content/catalog';
import { GAMES } from '@/content/games';
import {
  SORTS,
  defaultFilters,
  filterAndSort,
  gamesForMode,
  tierGames,
  type Filters,
  type FreeType,
  type KindFilter,
  type ListMode,
  type SortKey,
} from '@/lib/filters';
import type { StoreId, TierId } from '@/lib/types';
import { GameCard } from './GameCard';
import { Icon } from './Icon';
import { useApp } from './Providers';

const FREE_TYPES: Array<[FreeType, string]> = [['all', 'Todos'], ['f2p', 'Gratis para jugar'], ['perm', 'Para siempre'], ['temp', 'Temporal'], ['wk', 'Fin de semana']];
const KINDS: Array<[KindFilter, string]> = [['all', 'Todos'], ['free', 'Gratis'], ['deal', 'En oferta']];
const DISCS = [0, 25, 50, 75];
/** Topes de precio en dólares (la moneda de las tiendas). */
const PRICES: Array<number | null> = [null, 3, 5, 10, 20];
const RAMS = [1, 2, 4, 6, 8, 12, 16];

const COPY: Record<ListMode, { crumb: string; title: string; desc: string; noun: [string, string] }> = {
  deals: { crumb: 'Ofertas', title: 'Todas las ofertas', desc: 'Juegos con descuento comprobado en tiendas oficiales. Filtra por tienda, descuento, precio y por lo que corre en tu PC.', noun: ['oferta', 'ofertas'] },
  free: { crumb: 'Juegos gratis', title: 'Juegos gratis', desc: 'Juegos gratuitos de tiendas oficiales, con sus compras opcionales y requisitos a la vista.', noun: ['juego gratis', 'juegos gratis'] },
  pc: { crumb: 'PC modesta', title: 'Juegos para una PC modesta', desc: 'Elige el nivel de tu PC y mira todo lo que puede correr.', noun: ['juego', 'juegos'] },
};

function filtersFromParams(mode: ListMode, p: URLSearchParams): Filters {
  const f = defaultFilters(mode);
  const num = (k: string) => {
    const v = parseFloat(p.get(k) ?? '');
    return Number.isFinite(v) && v > 0 ? v : null;
  };
  f.maxUsd = num('max');
  f.ram = num('ram');
  const tipo = p.get('tipo');
  if (FREE_TYPES.some(([id]) => id === tipo)) f.type = tipo as FreeType;
  const orden = p.get('orden');
  if (SORTS[mode].some(([id]) => id === orden)) f.sort = orden as SortKey;
  const nivel = p.get('nivel');
  if (TIERS.some((t) => t.id === nivel)) f.tier = nivel as TierId;
  const clase = p.get('clase');
  if (KINDS.some(([id]) => id === clase)) f.kind2 = clase as KindFilter;
  return f;
}

function uniq<T>(list: T[]): T[] {
  return list.filter((v, i) => list.indexOf(v) === i);
}

function ChipGroup<T extends string | number | null>({ options, value, onChange }: { options: Array<[T, string]>; value: T; onChange: (v: T) => void }) {
  return (
    <div className="f-chips">
      {options.map(([v, label]) => (
        <button key={String(v)} type="button" className="chip" aria-pressed={v === value} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function toggle<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

export function Listing({ mode }: { mode: ListMode }) {
  const params = useSearchParams();
  const { money, now } = useApp();
  const fmt = (usd: number) => {
    const m = money(usd * 100);
    return `${m.approx ? '≈' : ''}${m.text}`;
  };
  const [f, setF] = useState<Filters>(() => filtersFromParams(mode, new URLSearchParams(params.toString())));
  const [drawer, setDrawer] = useState(false);
  const patch = (p: Partial<Filters>) => setF((cur) => ({ ...cur, ...p }));

  const tier = TIERS.find((t) => t.id === f.tier)!;
  const copy = COPY[mode];
  const active = useMemo(() => gamesForMode(GAMES, mode, now), [mode, now]);
  const base = useMemo(() => (mode === 'pc' ? tierGames(active, tier) : active), [mode, active, tier]);
  const list = useMemo(() => filterAndSort(GAMES, f, mode, tier, now), [f, mode, tier, now]);

  const stores = useMemo(() => uniq(active.flatMap((g) => g.offers.filter((o) => o.available).map((o) => o.store))).sort(), [active]);
  const genres = useMemo(() => uniq(active.map((g) => g.genre)).sort((a, b) => a.localeCompare(b, 'es')), [active]);
  const storeCount = (s: StoreId) => active.filter((g) => g.offers.some((o) => o.available && o.store === s)).length;
  // Solo se ofrecen los tipos de gratuidad que existen hoy en el catálogo.
  const freeTypes = FREE_TYPES.filter(([id]) => id === 'all' || active.some((g) => g.kind === id));

  const title = mode === 'pc' ? `Juegos para una PC ${tier.name.toLowerCase()}` : copy.title;
  const desc =
    mode === 'pc'
      ? `Todo lo que corre con ${tier.description.charAt(0).toLowerCase()}${tier.description.slice(1)}, según los requisitos publicados. Los mínimos no garantizan FPS estables en tu equipo.`
      : copy.desc;

  useEffect(() => {
    document.title = `${mode === 'pc' ? `PC ${tier.name.toLowerCase()}` : copy.title} · LowKey`;
  }, [mode, tier, copy.title]);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawer]);

  const chooseTier = (id: TierId) => {
    patch({ tier: id });
    try {
      history.replaceState(null, '', `?nivel=${id}`);
    } catch {
      /* sin historial: no pasa nada */
    }
  };

  const clearAll = () => setF((cur) => ({ ...defaultFilters(mode, cur.tier), sort: cur.sort }));

  type Chip = { key: string; label: string; clear: () => void };
  const chips: Chip[] = [];
  if (f.q.trim()) chips.push({ key: 'q', label: `“${f.q.trim()}”`, clear: () => patch({ q: '' }) });
  f.stores.forEach((s) => chips.push({ key: `s-${s}`, label: STORES[s].name, clear: () => patch({ stores: f.stores.filter((x) => x !== s) }) }));
  f.genres.forEach((g) => chips.push({ key: `g-${g}`, label: g, clear: () => patch({ genres: f.genres.filter((x) => x !== g) }) }));
  if (mode === 'deals' && f.disc) chips.push({ key: 'disc', label: `${f.disc} % o más`, clear: () => patch({ disc: 0 }) });
  if (mode !== 'free' && f.maxUsd) chips.push({ key: 'max', label: `Hasta ${fmt(f.maxUsd)}`, clear: () => patch({ maxUsd: null }) });
  if (mode === 'free' && f.type !== 'all') chips.push({ key: 'type', label: FREE_TYPES.find(([id]) => id === f.type)![1], clear: () => patch({ type: 'all' }) });
  if (mode === 'pc' && f.kind2 !== 'all') chips.push({ key: 'kind', label: KINDS.find(([id]) => id === f.kind2)![1], clear: () => patch({ kind2: 'all' }) });
  if (mode !== 'pc' && f.ram != null) chips.push({ key: 'ram', label: `Hasta ${f.ram} GB de RAM`, clear: () => patch({ ram: null }) });
  if (mode !== 'pc' && f.noGpu) chips.push({ key: 'gpu', label: 'Sin GPU dedicada', clear: () => patch({ noGpu: false }) });
  if (f.soon) chips.push({ key: 'soon', label: 'Vence pronto', clear: () => patch({ soon: false }) });

  const priceOptions = PRICES.map((p): [number | null, string] => [p, p == null ? 'Sin límite' : `Hasta ${fmt(p)}`]);

  return (
    <>
      <main className="container">
        <div className="crumbs">
          <Link prefetch={false} href="/">
            Inicio
          </Link>
          <span>/</span>
          <b>{copy.crumb}</b>
        </div>
        <div className="page-head">
          <h1>{title}</h1>
          <p>{desc}</p>
        </div>

        {mode === 'pc' && (
          <div className="tier-grid tier-switch" role="group" aria-label="Nivel de tu PC">
            {TIERS.map((t) => (
              <button key={t.id} type="button" className="tier" aria-pressed={t.id === f.tier} onClick={() => chooseTier(t.id)}>
                <span className="ib">
                  <Icon name="chip" size={22} />
                </span>
                <h3>{t.name}</h3>
                <p>{t.description}</p>
                <span className="count">{tierGames(gamesForMode(GAMES, 'pc', now), t).length} juegos</span>
              </button>
            ))}
          </div>
        )}

        <div className="toolbar">
          <label className="search-lite">
            <Icon name="search" />
            <span className="sr-only">Buscar por nombre o género</span>
            <input type="search" placeholder="Buscar por nombre o género" autoComplete="off" value={f.q} onChange={(e) => patch({ q: e.target.value })} />
          </label>
          <label className="sr-only" htmlFor="sort">
            Ordenar por
          </label>
          <select id="sort" className="select" value={f.sort} onChange={(e) => patch({ sort: e.target.value as SortKey })}>
            {SORTS[mode].map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
          <button className="btn btn-outline filter-btn" type="button" onClick={() => setDrawer(true)}>
            <Icon name="filter" /> Filtros {chips.length ? `(${chips.length})` : ''}
          </button>
        </div>

        <div className="list-layout">
          <aside className={`filters${drawer ? ' open' : ''}`} aria-label="Filtros">
            <div className="f-head">
              <span>Filtros</span>
              <button type="button" className="cp-close" aria-label="Cerrar filtros" onClick={() => setDrawer(false)}>
                <Icon name="close" />
              </button>
            </div>

            {mode === 'deals' && (
              <div className="f-group">
                <h3>Descuento mínimo</h3>
                <ChipGroup options={DISCS.map((d): [number, string] => [d, d ? `${d} %+` : 'Todos'])} value={f.disc} onChange={(v) => patch({ disc: v })} />
              </div>
            )}
            {mode === 'pc' && (
              <div className="f-group">
                <h3>Qué mostrar</h3>
                <ChipGroup options={KINDS} value={f.kind2} onChange={(v) => patch({ kind2: v })} />
              </div>
            )}
            {mode === 'free' && (
              <div className="f-group">
                <h3>Tipo</h3>
                <ChipGroup options={freeTypes} value={f.type} onChange={(v) => patch({ type: v })} />
              </div>
            )}
            {mode !== 'free' && (
              <div className="f-group">
                <h3>Precio máximo</h3>
                <ChipGroup options={priceOptions} value={f.maxUsd} onChange={(v) => patch({ maxUsd: v })} />
              </div>
            )}

            <div className="f-group">
              <h3>Tienda</h3>
              <div className="f-opts">
                {stores.map((s) => (
                  <label key={s} className="check">
                    <input type="checkbox" checked={f.stores.includes(s)} onChange={() => patch({ stores: toggle(f.stores, s) })} />
                    {STORES[s].name}
                    <small>{storeCount(s)}</small>
                  </label>
                ))}
              </div>
            </div>
            <div className="f-group">
              <h3>Género</h3>
              <div className="f-opts">
                {genres.map((g) => (
                  <label key={g} className="check">
                    <input type="checkbox" checked={f.genres.includes(g)} onChange={() => patch({ genres: toggle(f.genres, g) })} />
                    {g}
                  </label>
                ))}
              </div>
            </div>
            {mode !== 'pc' && (
              <div className="f-group">
                <h3>Mi PC</h3>
                <label className="field" style={{ marginBottom: 12 }}>
                  RAM disponible
                  <select className="select" value={f.ram ?? ''} onChange={(e) => patch({ ram: e.target.value ? parseInt(e.target.value, 10) : null })}>
                    <option value="">Cualquiera</option>
                    {RAMS.map((r) => (
                      <option key={r} value={r}>
                        Hasta {r} GB
                      </option>
                    ))}
                  </select>
                </label>
                <label className="check">
                  <input type="checkbox" checked={f.noGpu} onChange={(e) => patch({ noGpu: e.target.checked })} />
                  Sin GPU dedicada
                </label>
              </div>
            )}
            <div className="f-group">
              <h3>Más</h3>
              <div className="f-opts">
                <label className="check">
                  <input type="checkbox" checked={f.soon} onChange={(e) => patch({ soon: e.target.checked })} />
                  Vence en 3 días o menos
                </label>
              </div>
            </div>
            <button type="button" className="f-clear" onClick={clearAll}>
              Limpiar todos los filtros
            </button>
            <button type="button" className="btn btn-primary f-apply" onClick={() => setDrawer(false)}>
              Ver {list.length} {list.length === 1 ? copy.noun[0] : copy.noun[1]}
            </button>
          </aside>

          <section aria-live="polite">
            {chips.length > 0 && (
              <div className="active-f">
                {chips.map((a) => (
                  <button key={a.key} type="button" aria-label={`Quitar filtro ${a.label}`} onClick={a.clear}>
                    {a.label}
                    <Icon name="close" size={14} />
                  </button>
                ))}
              </div>
            )}
            <div className="results-bar">
              <span>
                Mostrando <b>{list.length}</b> de {base.length} {copy.noun[1]}
                {mode === 'pc' ? ' que corren en este nivel' : ''}
              </span>
              <span>{chips.length ? '' : 'Sin filtros activos'}</span>
            </div>
            <div className="results">
              {list.length ? (
                list.map((g) => <GameCard key={g.slug} game={g} />)
              ) : (
                <p className="empty" style={{ gridColumn: '1/-1' }}>
                  No hay {copy.noun[1]} con esos filtros. Prueba a subir el precio máximo, quitar una tienda o limpiar los filtros.
                </p>
              )}
            </div>
          </section>
        </div>
      </main>
      <div className={`f-backdrop${drawer ? ' open' : ''}`} onClick={() => setDrawer(false)} />
    </>
  );
}

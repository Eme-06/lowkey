'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { GUIDES } from '@/content/guides';
import { getGame } from '@/content/games';
import { GuideCard } from './GuideCard';
import { Icon } from './Icon';

type GuideFilter = 'all' | 'general' | 'juego';
const TABS: Array<[GuideFilter, string]> = [['all', 'Todas'], ['general', 'Generales'], ['juego', 'De juegos']];

export function GuideList() {
  const params = useSearchParams();
  const tipo = params.get('tipo');
  const [type, setType] = useState<GuideFilter>(tipo === 'juego' || tipo === 'general' ? tipo : 'all');
  const [q, setQ] = useState('');

  const query = q.trim().toLowerCase();
  const list = GUIDES.filter((g) => {
    if (type !== 'all' && g.type !== type) return false;
    const game = g.gameSlug ? getGame(g.gameSlug) : undefined;
    return !query || `${g.title} ${g.description} ${game?.title ?? ''}`.toLowerCase().includes(query);
  });

  return (
    <main className="container">
      <div className="crumbs">
        <Link prefetch={false} href="/">Inicio</Link>
        <span>/</span>
        <b>Guías</b>
      </div>
      <div className="page-head">
        <h1>Guías</h1>
        <p>Guías generales para empezar y guías de juegos concretos: ajustes para PC modestas, consejos y dónde comprarlos.</p>
      </div>
      <div className="toolbar">
        <label className="search-lite">
          <Icon name="search" />
          <span className="sr-only">Buscar una guía</span>
          <input type="search" placeholder="Buscar una guía o un juego" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className="tabs" role="tablist" aria-label="Tipo de guía">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" className="chip" role="tab" aria-pressed={type === id} onClick={() => setType(id)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <p className="fine" style={{ marginBottom: 14 }}>
        Mostrando {list.length} de {GUIDES.length} guías
      </p>
      <div className="guides" aria-live="polite" style={{ paddingBottom: 56 }}>
        {list.length ? list.map((g) => <GuideCard key={g.slug} guide={g} />) : <p className="empty" style={{ gridColumn: '1/-1' }}>No encontramos guías con esa búsqueda.</p>}
      </div>
    </main>
  );
}

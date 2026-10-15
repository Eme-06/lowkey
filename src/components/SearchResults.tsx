'use client';
// Página /buscar/?q=…: todos los juegos que coinciden con la búsqueda, con la misma tarjeta que los listados.

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import { searchGames, withOffers } from '@/lib/search';
import { GameCard } from './GameCard';
import { GameSearch } from './GameSearch';
import { useApp } from './Providers';

export function SearchResults() {
  const params = useSearchParams();
  const q = (params.get('q') ?? '').trim().slice(0, 80);
  const { games } = useApp();
  const list = useMemo(() => searchGames(withOffers(games), q), [games, q]);

  return (
    <main className="container">
      <div className="crumbs">
        <Link prefetch={false} href="/">
          Inicio
        </Link>
        <span>/</span>
        <b>Buscar</b>
      </div>
      <div className="page-head">
        <h1>{q ? `Resultados para “${q}”` : 'Buscar un juego'}</h1>
        <p>
          {!q
            ? 'Escribe el nombre de un juego o un género (por ejemplo, plataformas o acción).'
            : list.length
              ? `${list.length} ${list.length === 1 ? 'juego encontrado' : 'juegos encontrados'}. La búsqueda no distingue mayúsculas ni acentos.`
              : 'No hay coincidencias.'}
        </p>
      </div>
      {/* `key` hace que la barra se actualice si la búsqueda cambia desde la cabecera. */}
      <GameSearch key={q} variant="hero" initialQuery={q} placeholder="Busca otro juego o género" />

      <section style={{ padding: '28px 0 40px' }}>
        {list.length > 0 && (
          <div className="cards">
            {list.map((g) => (
              <GameCard key={g.slug} game={g} />
            ))}
          </div>
        )}
        {q && list.length === 0 && (
          <div className="note" style={{ marginTop: 0 }}>
            <span>
              <b>No encontramos “{q}”</b>
              Revisa que esté bien escrito o prueba con una sola palabra del nombre, o con un género. También puedes ver{' '}
              <Link prefetch={false} href="/ofertas/" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
                todas las ofertas
              </Link>{' '}
              o los{' '}
              <Link prefetch={false} href="/gratis/" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
                juegos gratis
              </Link>
              .
            </span>
          </div>
        )}
      </section>
    </main>
  );
}

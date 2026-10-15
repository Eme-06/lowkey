import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SearchResults } from '@/components/SearchResults';

export const metadata: Metadata = {
  title: 'Buscar un juego',
  description: 'Busca un juego por nombre o género entre las ofertas y los juegos gratis de LowKey.',
  // Cada búsqueda es una página distinta sin contenido propio: no tiene sentido que aparezca en los buscadores.
  robots: { index: false },
};

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchResults />
    </Suspense>
  );
}

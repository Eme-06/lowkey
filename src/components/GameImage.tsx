'use client';
// Portada de un juego. Orden de carga: copia propia del sitio → URL de origen de la tienda → degradado de color.
// El degradado ya está pintado por el contenedor `.art`, así que si ninguna imagen carga simplemente no se ve nada encima.

import { useState } from 'react';
import type { Game } from '@/lib/types';

interface Props {
  game: Game;
  /** Texto alternativo. En tarjetas con enlace va vacío (el enlace ya nombra el juego); en la ficha usa el de la portada. */
  decorative?: boolean;
  /** Primera imagen visible de la página: se carga sin esperar. */
  eager?: boolean;
}

export function GameImage({ game, decorative = false, eager = false }: Props) {
  const { src, remoteUrl, alt } = game.image;
  const sources = [src, remoteUrl];
  const [index, setIndex] = useState(0);
  if (index >= sources.length) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- exportación estática sin optimizador de imágenes
    <img
      className="art-img"
      src={sources[index]}
      alt={decorative ? '' : alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setIndex((i) => i + 1)}
    />
  );
}

import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { SLOGAN } from '@/content/catalog';

export const metadata: Metadata = { title: 'Sobre LowKey', description: 'Qué es LowKey, cómo trabajamos y qué no hacemos.' };

export default function AboutPage() {
  return (
    <LegalPage title="Sobre LowKey" intro={`${SLOGAN}. LowKey reúne juegos legales que corren en PCs modestas y caben en presupuestos bajos.`}>
      <h2>Qué hacemos</h2>
      <p>
        Mostramos juegos gratis para conservar, promociones temporales y ofertas en tiendas oficiales, con los requisitos, la región y la moneda a la vista. Cada
        dato lleva su fuente y la fecha de revisión.
      </p>
      <h2>Qué no hacemos</h2>
      <ul>
        <li>No vendemos claves ni alojamos instaladores: siempre te llevamos a la tienda oficial.</li>
        <li>No prometemos rendimiento exacto: los requisitos publicados no son una prueba de FPS.</li>
        <li>No copiamos descripciones largas ni usamos imágenes sin derechos.</li>
      </ul>
      <h2>Hecho en República Dominicana</h2>
      <p>
        LowKey nace en República Dominicana. Mostramos el precio de la tienda de EE. UU. en dólares y, si eliges otro país, un equivalente estimado (≈); iremos sumando
        precios regionales verificados. Lee <a href="/metodologia/">cómo verificamos los precios</a> y el <a href="/afiliados/">aviso de afiliados</a>.
      </p>
    </LegalPage>
  );
}

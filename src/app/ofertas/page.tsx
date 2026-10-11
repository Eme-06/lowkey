import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Listing } from '@/components/Listing';

export const metadata: Metadata = {
  title: 'Todas las ofertas',
  description: 'Todos los juegos en oferta con descuento comprobado. Filtra por tienda, descuento, precio y lo que corre en tu PC.',
};

export default function OffersPage() {
  return (
    <Suspense fallback={null}>
      <Listing mode="deals" />
    </Suspense>
  );
}

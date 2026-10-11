import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Listing } from '@/components/Listing';

export const metadata: Metadata = {
  title: 'Juegos gratis',
  description: 'Juegos gratis para conservar, temporales, fines de semana gratis y free-to-play, con requisitos claros.',
};

export default function FreePage() {
  return (
    <Suspense fallback={null}>
      <Listing mode="free" />
    </Suspense>
  );
}

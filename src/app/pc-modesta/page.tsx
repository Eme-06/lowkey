import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Listing } from '@/components/Listing';

export const metadata: Metadata = {
  title: 'PC modesta',
  description: 'Juegos que corren en tu PC según su nivel: muy básica, básica o intermedia, con requisitos publicados.',
};

export default function ModestPcPage() {
  return (
    <Suspense fallback={null}>
      <Listing mode="pc" />
    </Suspense>
  );
}

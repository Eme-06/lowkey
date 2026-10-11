import type { Metadata } from 'next';
import { Suspense } from 'react';
import { GuideList } from '@/components/GuideList';

export const metadata: Metadata = {
  title: 'Guías',
  description: 'Guías generales para empezar y guías de juegos concretos: ajustes, consejos y dónde comprarlos.',
};

export default function GuidesPage() {
  return (
    <Suspense fallback={null}>
      <GuideList />
    </Suspense>
  );
}

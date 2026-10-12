import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GameDetail } from '@/components/GameDetail';
import { GAMES, getGame } from '@/content/games';
import { bestOffer } from '@/lib/games';
import { formatUsd } from '@/lib/money';

export const dynamicParams = false;

export function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) return {};
  const best = bestOffer(game);
  return {
    title: game.title,
    description: `${game.title}: ${game.blurb} Requisitos mínimos: ${game.requirements.min.ram} de RAM. ${best.priceCents === 0 ? 'Gratis para jugar.' : `Desde ${formatUsd(best.priceCents!)} en la tienda oficial.`}`,
    openGraph: { images: [{ url: game.image.src, alt: game.image.alt }] },
  };
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();
  return <GameDetail game={game} />;
}

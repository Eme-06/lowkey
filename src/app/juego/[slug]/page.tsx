import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GameDetail } from '@/components/GameDetail';
import { GAMES, getGame } from '@/content/games';
import { bestOffer } from '@/lib/games';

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
    description: `${game.title}: ${game.blurb} Requisitos: RAM ${game.ramGb} GB. Compara el precio en tiendas oficiales.${best.priceDop === 0 ? ' Gratis.' : ''}`,
  };
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();
  return <GameDetail game={game} />;
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { CSSProperties } from 'react';
import { GameCard } from '@/components/GameCard';
import { GuideCard } from '@/components/GuideCard';
import { Icon } from '@/components/Icon';
import { getGame } from '@/content/games';
import { GUIDES, getGuide } from '@/content/guides';

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  return guide ? { title: guide.title, description: guide.description } : {};
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();
  const game = guide.gameSlug ? getGame(guide.gameSlug) : undefined;
  const more = GUIDES.filter((g) => g.slug !== guide.slug)
    .sort((a, b) => Number(b.type === guide.type) - Number(a.type === guide.type))
    .slice(0, 3);

  return (
    <main className="container">
      <div className="crumbs">
        <Link prefetch={false} href="/">Inicio</Link>
        <span>/</span>
        <Link prefetch={false} href="/guias/">Guías</Link>
        <span>/</span>
        <b>{guide.title}</b>
      </div>
      <article className="article">
        <div className="a-meta">
          <span className="time">
            <Icon name="book" size={14} />
            {game ? `Guía de juego · ${game.title}` : 'Guía'}
          </span>
          <span className="fine">{guide.minutes} min de lectura</span>
        </div>
        <h1>{guide.title}</h1>
        <p className="a-lead">{guide.description}</p>
        <div className="art a-art" style={{ '--a': guide.art[0], '--b': guide.art[1] } as CSSProperties} />
        <div className="a-body">
          {guide.sections.map((s) => (
            <div key={s.heading}>
              <h2>{s.heading}</h2>
              <p>{s.text}</p>
              {s.list && (
                <ul>
                  {s.list.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
        {game && (
          <section className="game-ref">
            <h2>El juego de esta guía</h2>
            <div className="game-ref-card">
              <GameCard game={game} />
              <div className="game-ref-text">
                <p>
                  Mira la ficha de <b>{game.title}</b> para ver los requisitos, comparar el precio en otras tiendas y comprobar si corre en tu PC.
                </p>
                <Link prefetch={false} className="btn btn-primary" href={`/juego/${game.slug}/`}>
                  Ver ficha y comparar precios <Icon name="arrow" size={16} />
                </Link>
              </div>
            </div>
          </section>
        )}
        <p className="fine" style={{ marginTop: 28 }}>
          Guía de ejemplo del prototipo. Los ajustes y resultados dependen de cada equipo y no sustituyen a los requisitos oficiales.
        </p>
      </article>
      <section style={{ padding: '40px 0 56px' }}>
        <div className="section-head">
          <div>
            <h2>Más guías</h2>
          </div>
          <div className="sec-actions">
            <Link prefetch={false} className="see-all" href="/guias/">
              Ver todo <Icon name="arrow" size={16} />
            </Link>
          </div>
        </div>
        <div className="guides">
          {more.map((g) => (
            <GuideCard key={g.slug} guide={g} />
          ))}
        </div>
      </section>
    </main>
  );
}

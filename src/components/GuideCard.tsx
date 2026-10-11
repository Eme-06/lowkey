import Link from 'next/link';
import type { CSSProperties } from 'react';
import { getGame } from '@/content/games';
import type { Guide } from '@/lib/types';
import { Icon } from './Icon';

export function GuideCard({ guide }: { guide: Guide }) {
  const game = guide.gameSlug ? getGame(guide.gameSlug) : undefined;
  const tag = game ? `Guía de juego · ${game.title}` : 'Guía';
  const href = `/guias/${guide.slug}/`;
  return (
    <article className="guide">
      <Link prefetch={false} className="art" href={href} style={{ '--a': guide.art[0], '--b': guide.art[1] } as CSSProperties} aria-label={guide.title} />
      <div className="guide-body">
        <span className="time">
          <Icon name="book" size={14} />
          {tag} · {guide.minutes} min
        </span>
        <h3>
          <Link prefetch={false} href={href}>{guide.title}</Link>
        </h3>
        <p>{guide.description}</p>
      </div>
    </article>
  );
}

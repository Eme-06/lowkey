import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/content/catalog';
import { GAMES } from '@/content/games';
import { GUIDES } from '@/content/guides';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['/', '/gratis/', '/ofertas/', '/pc-modesta/', '/guias/', '/sobre/', '/metodologia/', '/afiliados/', '/contacto/', '/privacidad/', '/cookies/', '/terminos/'];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}` })),
    ...GAMES.map((g) => ({ url: `${SITE_URL}/juego/${g.slug}/` })),
    ...GUIDES.map((g) => ({ url: `${SITE_URL}/guias/${g.slug}/` })),
  ];
}

import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { MobileTabs } from '@/components/MobileTabs';
import { Providers } from '@/components/Providers';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { SITE_URL, SLOGAN } from '@/content/catalog';
import './globals.css';

const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-inter', display: 'swap' });

const DESCRIPTION =
  'Grandes juegos, pequeños presupuestos. Juegos gratis para conservar, promociones temporales y ofertas con requisitos claros, región y moneda.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `LowKey · ${SLOGAN}`, template: '%s · LowKey' },
  description: DESCRIPTION,
  openGraph: { title: `LowKey · ${SLOGAN}`, description: DESCRIPTION, locale: 'es_DO', type: 'website', siteName: 'LowKey' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0b0f0d' };

// Evita el destello: aplica el tema guardado antes de pintar. Por defecto es oscuro.
const THEME_SCRIPT = `try{document.documentElement.setAttribute('data-theme',localStorage.getItem('lowkey-theme')==='light'?'light':'dark')}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" data-theme="dark" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <Providers>
          <SiteHeader />
          {children}
          <SiteFooter />
          <MobileTabs />
        </Providers>
      </body>
    </html>
  );
}

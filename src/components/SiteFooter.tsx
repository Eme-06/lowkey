import Link from 'next/link';
import { SLOGAN } from '@/content/catalog';
import { Logo } from './Icon';

const LINKS = [
  { href: '/gratis/', label: 'Juegos gratis' },
  { href: '/ofertas/', label: 'Ofertas' },
  { href: '/pc-modesta/', label: 'PC modesta' },
  { href: '/guias/', label: 'Guías' },
  { href: '/sobre/', label: 'Sobre LowKey' },
  { href: '/metodologia/', label: 'Cómo verificamos' },
  { href: '/afiliados/', label: 'Afiliados' },
  { href: '/contacto/', label: 'Contacto' },
  { href: '/privacidad/', label: 'Privacidad' },
  { href: '/cookies/', label: 'Cookies' },
  { href: '/terminos/', label: 'Términos' },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="foot-row">
          <div className="foot-brand">
            <Link prefetch={false} className="logo" href="/" aria-label="LowKey">
              <Logo />
              <span className="logo-text">
                Low<b>Key</b>
              </span>
            </Link>
            <span className="tagline">{SLOGAN}</span>
          </div>
          <nav className="foot-links" aria-label="Pie de página">
            {LINKS.map((l) => (
              <Link prefetch={false} key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <p className="fine">
          LowKey no aloja instaladores ni vende claves: siempre te llevamos a la tienda oficial. Los precios se verifican a mano en la
          tienda de EE. UU. (en dólares) y pueden variar según tu país; confirma siempre en el sitio oficial. Los nombres de los juegos
          pertenecen a sus titulares y se usan solo para identificarlos.
        </p>
      </div>
    </footer>
  );
}

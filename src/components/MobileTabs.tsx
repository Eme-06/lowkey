'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from './Icon';

const TABS: Array<{ icon: IconName; label: string; href: string }> = [
  { icon: 'home', label: 'Inicio', href: '/' },
  { icon: 'gift', label: 'Gratis', href: '/gratis/' },
  { icon: 'tag', label: 'Ofertas', href: '/ofertas/' },
  { icon: 'chip', label: 'Mi PC', href: '/pc-modesta/' },
  { icon: 'book', label: 'Guías', href: '/guias/' },
];

export function MobileTabs() {
  const pathname = usePathname();
  // En la ficha de un juego se muestra la barra fija de compra en su lugar.
  if (pathname.startsWith('/juego/')) return null;
  return (
    <nav className="mobile-tabs" aria-label="Navegación inferior">
      {TABS.map((t) => {
        const on = t.href === '/' ? pathname === '/' : pathname.startsWith(t.href);
        return (
          <Link prefetch={false} key={t.href} href={t.href} className={on ? 'on' : undefined}>
            <Icon name={t.icon} size={22} />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

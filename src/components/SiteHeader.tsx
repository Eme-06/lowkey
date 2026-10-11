'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Icon, Logo } from './Icon';
import { CountryPanel } from './CountryPanel';
import { useApp } from './Providers';

const LINKS = [
  { href: '/gratis/', label: 'Juegos gratis' },
  { href: '/ofertas/', label: 'Ofertas' },
  { href: '/pc-modesta/', label: 'PC modesta' },
  { href: '/guias/', label: 'Guías' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, setTheme, country, countryOpen, setCountryOpen } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="container bar">
          <Link prefetch={false} className="logo" href="/" aria-label="LowKey, inicio">
            <Logo />
            <span className="logo-text">
              Low<b>Key</b>
            </span>
          </Link>
          <nav className={`nav${menuOpen ? ' open' : ''}`} id="nav" aria-label="Principal">
            {LINKS.map((l) => (
              <Link prefetch={false} key={l.href} href={l.href} aria-current={pathname.startsWith(l.href) ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="actions">
            <Link prefetch={false} className="pill search-pill" href="/#buscar">
              <Icon name="search" size={16} />
              Buscar un juego
            </Link>
            <button
              type="button"
              className="pill"
              id="country-btn"
              aria-haspopup="dialog"
              aria-expanded={countryOpen}
              aria-controls="country-panel"
              title="País y moneda"
              onClick={() => setCountryOpen(!countryOpen)}
            >
              <Icon name="globe" size={16} />
              <span>
                {country.code} · {country.symbol}
              </span>
              <Icon name="down" size={14} />
            </button>
            <div className="theme-toggle" role="group" aria-label="Tema de color">
              <button type="button" aria-label="Modo claro" title="Modo claro" aria-pressed={theme === 'light'} onClick={() => setTheme('light')}>
                <Icon name="sun" size={17} />
              </button>
              <button type="button" aria-label="Modo oscuro" title="Modo oscuro" aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')}>
                <Icon name="moon" size={17} />
              </button>
            </div>
            <button
              type="button"
              className="icon-btn"
              aria-label="Abrir menú"
              aria-expanded={menuOpen}
              aria-controls="nav"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <Icon name="menu" size={22} />
            </button>
          </div>
        </div>
      </header>
      <CountryPanel />
    </>
  );
}

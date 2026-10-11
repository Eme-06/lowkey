'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { COUNTRIES, DEFAULT_COUNTRY } from '@/content/catalog';
import type { Country, Regional } from '@/lib/types';
import { formatMoney, type Money } from '@/lib/money';

type Theme = 'dark' | 'light';

interface AppState {
  theme: Theme;
  setTheme: (t: Theme) => void;
  country: Country;
  setCountry: (code: string) => void;
  countryOpen: boolean;
  setCountryOpen: (open: boolean) => void;
  /** Formatea un importe base en DOP para el país elegido. */
  money: (dop: number, regional?: Regional) => Money;
}

const Ctx = createContext<AppState | null>(null);
const THEME_KEY = 'lowkey-theme';
const COUNTRY_KEY = 'lowkey-country';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* sin almacenamiento: la página funciona igual con los valores por defecto */
  }
}

export function Providers({ children }: { children: ReactNode }) {
  // El tema por defecto es oscuro. La elección del visitante se recupera tras montar.
  const [theme, setThemeState] = useState<Theme>('dark');
  const [country, setCountryState] = useState<Country>(DEFAULT_COUNTRY);
  const [countryOpen, setCountryOpen] = useState(false);

  useEffect(() => {
    if (read(THEME_KEY) === 'light') setThemeState('light');
    const saved = COUNTRIES.find((c) => c.code === read(COUNTRY_KEY));
    if (saved) setCountryState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f5f8f6' : '#0b0f0d');
  }, [theme]);

  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    write(THEME_KEY, t);
  }, []);

  const setCountry = useCallback((code: string) => {
    const found = COUNTRIES.find((c) => c.code === code);
    if (!found) return;
    setCountryState(found);
    write(COUNTRY_KEY, found.code);
  }, []);

  const value = useMemo<AppState>(
    () => ({
      theme,
      setTheme,
      country,
      setCountry,
      countryOpen,
      setCountryOpen,
      money: (dop, regional) => formatMoney(dop, country, regional),
    }),
    [theme, setTheme, country, setCountry, countryOpen],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp debe usarse dentro de <Providers>');
  return ctx;
}

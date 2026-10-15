'use client';
// Estado compartido: tema, país/moneda y reloj.

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { COUNTRIES, DEFAULT_COUNTRY } from '@/content/catalog';
import { GAMES } from '@/content/games';
import { DATA_AS_OF } from '@/lib/dates';
import type { LowDto } from '@/lib/history-api';
import { fetchLowsList } from '@/lib/live-history';
import { fetchLiveOffers, mergeLiveOffers, type LiveOffers, type LiveStatus } from '@/lib/live-offers';
import type { Country, Game, Regional } from '@/lib/types';
import { formatMoney, type Money } from '@/lib/money';

/** Cada cuánto se vuelven a pedir las ofertas mientras la página sigue abierta. */
const LIVE_REFRESH_MS = 10 * 60_000;

type Theme = 'dark' | 'light';

interface AppState {
  theme: Theme;
  setTheme: (t: Theme) => void;
  country: Country;
  setCountry: (code: string) => void;
  countryOpen: boolean;
  setCountryOpen: (open: boolean) => void;
  /** Formatea un importe base en centavos de USD para el país elegido. */
  money: (cents: number, regional?: Regional) => Money;
  /**
   * "Ahora" para etiquetas y para ocultar ofertas vencidas. El primer pintado usa el momento de la
   * verificación (para que coincida con el HTML estático); ya montado, usa el reloj real.
   */
  now: Date;
  /**
   * Catálogo con las ofertas vigentes. Arranca con la copia estática y, cuando la API responde, pasa a usar las ofertas
   * en vivo (un juego sin oferta en vivo desaparece de la lista).
   */
  games: Game[];
  getGame: (slug: string) => Game | undefined;
  /** 'loading' = aún no responde la API; 'live' = ofertas en vivo; 'snapshot' = la API falló y se usa la copia guardada. */
  liveStatus: LiveStatus;
  /** Momento en que la API generó las ofertas que se están mostrando (solo con liveStatus 'live'). */
  liveGeneratedAt: string | null;
  /** Mínimo registrado de un juego (USD, EE. UU.). undefined si la API del historial no respondió o no hay historial. */
  lowOf: (slug: string) => LowDto | undefined;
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
  const [now, setNow] = useState<Date>(() => new Date(DATA_AS_OF));
  const [live, setLive] = useState<LiveOffers | null>(null);
  const [liveStatus, setLiveStatus] = useState<LiveStatus>('loading');
  const [lows, setLows] = useState<Map<string, LowDto>>(new Map());

  // Ofertas en vivo: se piden al montar y cada 10 min. Si fallan, se conserva lo último bueno o la copia estática.
  // Los mínimos registrados se piden aparte, sin esperarse entre sí: el historial nunca retrasa las ofertas, y si falla
  // simplemente no se muestran etiquetas de mínimo.
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      fetchLowsList().then((lowList) => {
        if (!cancelled && lowList) setLows(new Map(lowList.map((l) => [l.game, l])));
      });
      const result = await fetchLiveOffers();
      if (cancelled) return;
      if (result && result.offers.length) {
        setLive(result);
        setLiveStatus('live');
      } else {
        setLiveStatus((s) => (s === 'live' ? s : 'snapshot'));
      }
    };
    load();
    const t = setInterval(load, LIVE_REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, []);

  const games = useMemo(() => (live ? mergeLiveOffers(GAMES, live.offers) : GAMES), [live]);

  useEffect(() => {
    if (read(THEME_KEY) === 'light') setThemeState('light');
    const saved = COUNTRIES.find((c) => c.code === read(COUNTRY_KEY));
    if (saved) setCountryState(saved);
  }, []);

  useEffect(() => {
    // Si el reloj del equipo fuera anterior a la verificación, se usa el momento de la verificación.
    const tick = () => setNow(new Date(Math.max(Date.now(), Date.parse(DATA_AS_OF))));
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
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
      money: (cents, regional) => formatMoney(cents, country, regional),
      now,
      games,
      getGame: (slug) => games.find((g) => g.slug === slug),
      liveStatus,
      liveGeneratedAt: live?.generatedAt ?? null,
      lowOf: (slug) => lows.get(slug),
    }),
    [theme, setTheme, country, setCountry, countryOpen, now, games, liveStatus, live, lows],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp debe usarse dentro de <Providers>');
  return ctx;
}

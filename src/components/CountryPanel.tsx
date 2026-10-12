'use client';

import { useEffect, useRef, useState } from 'react';
import { COUNTRIES } from '@/content/catalog';
import { Icon } from './Icon';
import { useApp } from './Providers';

export function CountryPanel() {
  const { country, setCountry, countryOpen, setCountryOpen } = useApp();
  const [q, setQ] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!countryOpen) return;
    setQ('');
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCountryOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
    };
  }, [countryOpen, setCountryOpen]);

  const query = q.trim().toLowerCase();
  const rows = COUNTRIES.filter(
    (c) => !query || `${c.name} ${c.currencyName} ${c.currency} ${c.code}`.toLowerCase().includes(query),
  );

  return (
    <>
      <div className={`backdrop${countryOpen ? ' open' : ''}`} onClick={() => setCountryOpen(false)} />
      <div className={`country-panel${countryOpen ? ' open' : ''}`} id="country-panel" role="dialog" aria-label="País y moneda">
        <div className="cp-head">
          <span>País y moneda</span>
          <button type="button" className="cp-close" aria-label="Cerrar" onClick={() => setCountryOpen(false)}>
            <Icon name="close" />
          </button>
        </div>
        <label className="cp-search">
          <Icon name="search" />
          <input ref={inputRef} type="search" placeholder="Buscar país o moneda" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className="cp-label">MÁS USADOS</div>
        <div className="cp-list">
          {rows.length ? (
            rows.map((c) => (
              <button
                key={c.code}
                type="button"
                className="cp-row"
                aria-current={c.code === country.code}
                onClick={() => {
                  setCountry(c.code);
                  setCountryOpen(false);
                }}
              >
                <span className="cp-code">{c.code}</span>
                <span className="cp-name">
                  <b>{c.name}</b>
                  <span>
                    {c.currencyName} ({c.currency})
                  </span>
                </span>
                <span className="cp-sym">{c.symbol}</span>
                {c.code === country.code && <Icon name="check" />}
              </button>
            ))
          ) : (
            <p className="cp-empty">No encontramos ese país. Prueba con el nombre o el código de la moneda.</p>
          )}
        </div>
        <div className="cp-note">
          <Icon name="info" size={16} />
          <span>
            Empiezas en Estados Unidos (dólares), que es el precio real de la tienda. En otro país mostramos el precio de tienda de ese país cuando existe; si
            no, un precio estimado (≈) con la tasa del día de la verificación. El precio final lo confirma la tienda oficial.
          </span>
        </div>
      </div>
    </>
  );
}

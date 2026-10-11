import type { Country, CurrencyCode, Regional } from './types';

const LOCALE: Record<CurrencyCode, string> = {
  DOP: 'en-US',
  USD: 'en-US',
  EUR: 'es-ES',
  MXN: 'es-MX',
  COP: 'es-CO',
  ARS: 'es-AR',
  CLP: 'es-CL',
  PEN: 'es-PE',
};

export interface Money {
  text: string;
  /** true cuando es una conversión aproximada y no el precio real de la tienda. */
  approx: boolean;
}

/**
 * Formatea un importe base en DOP para el país elegido.
 * - DOP: el precio tal cual.
 * - Otra moneda con precio regional: el precio real de la tienda.
 * - Otra moneda sin precio regional: conversión aproximada con la tasa de ejemplo.
 */
export function formatMoney(amountDop: number, country: Country, regional?: Regional): Money {
  if (amountDop === 0) return { text: `${country.symbol} 0`, approx: false };
  let value = amountDop;
  let approx = false;
  if (country.currency !== 'DOP') {
    const real = regional?.[country.currency];
    if (real != null) {
      value = real;
    } else {
      value = amountDop * country.rate;
      approx = true;
    }
  }
  const number = value.toLocaleString(LOCALE[country.currency], {
    useGrouping: true,
    minimumFractionDigits: country.decimals,
    maximumFractionDigits: country.decimals,
  });
  return { text: `${country.symbol} ${number}`, approx };
}

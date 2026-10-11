// Formato de dinero: el precio base es USD; otras monedas se muestran como conversión aproximada.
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
 * Formatea un importe base en USD para el país elegido.
 * - Dólares: el precio tal cual (es el precio de la tienda).
 * - Otra moneda con precio regional verificado: el precio real de esa tienda.
 * - Otra moneda sin precio regional: conversión aproximada con la tasa del día de la verificación.
 */
export function formatMoney(amountUsd: number, country: Country, regional?: Regional): Money {
  if (amountUsd === 0) return { text: `${country.symbol} 0`, approx: false };
  let value = amountUsd;
  let approx = false;
  if (country.currency !== 'USD') {
    const real = regional?.[country.currency];
    if (real != null) {
      value = real;
    } else {
      value = amountUsd * country.rate;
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

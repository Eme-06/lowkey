// Formato de dinero. Los importes son enteros en centavos y la moneda base de las ofertas es USD (tienda de EE. UU.).
// Solo el dólar es un precio real; en otra moneda se muestra una conversión aproximada, salvo que haya precio regional verificado.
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

/** Centavos enteros → "US$ 4.99". Es el precio real de la tienda de EE. UU. */
export function formatUsd(cents: number): string {
  return `US$ ${(cents / 100).toFixed(2)}`;
}

/**
 * Formatea un importe base en centavos de USD para el país elegido.
 * - Dólares: el precio tal cual (es el precio de la tienda).
 * - Otra moneda con precio regional verificado (en centavos): el precio real de esa tienda.
 * - Otra moneda sin precio regional: conversión aproximada con la tasa del día de la verificación.
 */
export function formatMoney(amountCents: number, country: Country, regional?: Regional): Money {
  if (amountCents === 0) return { text: `${country.symbol} 0`, approx: false };
  let value = amountCents / 100;
  let approx = false;
  if (country.currency !== 'USD') {
    const real = regional?.[country.currency];
    if (real != null) {
      value = real / 100;
    } else {
      value = (amountCents / 100) * country.rate;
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

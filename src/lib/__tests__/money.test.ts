// Pruebas del formato de dinero (los importes son centavos enteros).
import { describe, expect, it } from 'vitest';
import { COUNTRIES, DEFAULT_COUNTRY, SHOW_KEYSHOPS, STORES } from '@/content/catalog';
import { formatMoney, formatUsd } from '@/lib/money';

const c = (code: string) => COUNTRIES.find((x) => x.code === code)!;

describe('país por defecto', () => {
  it('es Estados Unidos en dólares, sin detección por IP', () => {
    expect(DEFAULT_COUNTRY.code).toBe('US');
    expect(DEFAULT_COUNTRY.currency).toBe('USD');
  });
});

describe('tiendas', () => {
  it('todas son oficiales y los keyshops siguen apagados', () => {
    for (const s of Object.values(STORES)) expect(s.category).toBe('oficial');
    expect(SHOW_KEYSHOPS).toBe(false);
  });
});

describe('formatUsd', () => {
  it('convierte centavos en dólares con dos decimales', () => {
    expect(formatUsd(499)).toBe('US$ 4.99');
    expect(formatUsd(1000)).toBe('US$ 10.00');
    expect(formatUsd(5)).toBe('US$ 0.05');
  });
});

describe('formatMoney (el precio base son centavos de USD)', () => {
  it('en dólares muestra el precio real de la tienda, sin aproximar', () => {
    expect(formatMoney(499, c('US'))).toEqual({ text: 'US$ 4.99', approx: false });
  });

  it('en pesos dominicanos es una conversión aproximada', () => {
    expect(formatMoney(499, c('DO'))).toEqual({ text: 'RD$ 302', approx: true });
  });

  it('separa miles según el país', () => {
    expect(formatMoney(2999, c('DO')).text).toBe('RD$ 1,815');
    expect(formatMoney(499, c('CO')).text).toBe('COL$ 16.151');
  });

  it('euros con coma decimal', () => {
    expect(formatMoney(499, c('EU'))).toEqual({ text: '€ 4,45', approx: true });
  });

  it('usa el precio regional verificado (en centavos) cuando existe', () => {
    expect(formatMoney(499, c('MX'), { MXN: 8900 })).toEqual({ text: 'MX$ 89', approx: false });
  });

  it('un juego gratis es gratis en cualquier moneda y nunca es aproximado', () => {
    expect(formatMoney(0, c('MX'))).toEqual({ text: 'MX$ 0', approx: false });
  });

  it('Panamá usa dólares', () => {
    expect(formatMoney(499, c('PA'))).toEqual({ text: 'US$ 4.99', approx: false });
  });
});

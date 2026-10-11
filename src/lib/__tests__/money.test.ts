// Pruebas del formato de dinero.
import { describe, expect, it } from 'vitest';
import { COUNTRIES } from '@/content/catalog';
import { formatMoney } from '@/lib/money';

const c = (code: string) => COUNTRIES.find((x) => x.code === code)!;

describe('formatMoney (el precio base es USD)', () => {
  it('en dólares muestra el precio real de la tienda, sin aproximar', () => {
    expect(formatMoney(4.99, c('US'))).toEqual({ text: 'US$ 4.99', approx: false });
  });

  it('en pesos dominicanos es una conversión aproximada', () => {
    expect(formatMoney(4.99, c('DO'))).toEqual({ text: 'RD$ 302', approx: true });
  });

  it('separa miles según el país', () => {
    expect(formatMoney(29.99, c('DO')).text).toBe('RD$ 1,815');
    expect(formatMoney(4.99, c('CO')).text).toBe('COL$ 16.151');
  });

  it('euros con coma decimal', () => {
    expect(formatMoney(4.99, c('EU'))).toEqual({ text: '€ 4,45', approx: true });
  });

  it('usa el precio regional verificado cuando existe', () => {
    expect(formatMoney(4.99, c('MX'), { MXN: 89 })).toEqual({ text: 'MX$ 89', approx: false });
  });

  it('un juego gratis es gratis en cualquier moneda y nunca es aproximado', () => {
    expect(formatMoney(0, c('MX'))).toEqual({ text: 'MX$ 0', approx: false });
  });

  it('Panamá usa dólares', () => {
    expect(formatMoney(4.99, c('PA'))).toEqual({ text: 'US$ 4.99', approx: false });
  });
});

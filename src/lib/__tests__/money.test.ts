import { describe, expect, it } from 'vitest';
import { COUNTRIES } from '@/content/catalog';
import { formatMoney } from '@/lib/money';

const c = (code: string) => COUNTRIES.find((x) => x.code === code)!;

describe('formatMoney', () => {
  it('muestra pesos dominicanos con separador de miles', () => {
    expect(formatMoney(1299, c('DO'))).toEqual({ text: 'RD$ 1,299', approx: false });
  });

  it('usa el precio real de la tienda cuando existe', () => {
    expect(formatMoney(420, c('US'), { USD: 7.49 })).toEqual({ text: 'US$ 7.49', approx: false });
  });

  it('convierte con aproximación cuando no hay precio regional', () => {
    const m = formatMoney(420, c('US'));
    expect(m.approx).toBe(true);
    expect(m.text).toBe('US$ 7.09');
  });

  it('un juego gratis es gratis en cualquier moneda y nunca es aproximado', () => {
    expect(formatMoney(0, c('MX'))).toEqual({ text: 'MX$ 0', approx: false });
  });

  it('redondea monedas sin decimales', () => {
    expect(formatMoney(270, c('MX'))).toEqual({ text: 'MX$ 81', approx: true });
  });

  it('Panamá usa dólares', () => {
    expect(formatMoney(420, c('PA'), { USD: 7.49 }).text).toBe('US$ 7.49');
  });
});

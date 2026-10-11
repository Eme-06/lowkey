import { describe, expect, it } from 'vitest';
import { checkedLabel, daysLeft, expiryLabel, expiryTone, getNow } from '@/lib/dates';

const now = getNow();
const H = 3_600_000;
const at = (hours: number) => new Date(now.getTime() + hours * H).toISOString();

describe('expiryLabel', () => {
  it('sin fecha', () => {
    expect(expiryLabel(null, now)).toBe('Sin fecha de vencimiento');
    expect(expiryLabel(null, now, { noDate: 'Sin fecha' })).toBe('Sin fecha');
  });

  it('días exactos', () => {
    expect(expiryLabel(at(72), now)).toBe('Vence en 3 d');
  });

  it('un día y horas', () => {
    expect(expiryLabel(at(30), now)).toBe('Vence en 1 d 6 h');
  });

  it('menos de un día', () => {
    expect(expiryLabel(at(5), now)).toBe('Vence en 5 h');
  });

  it('ya vencida', () => {
    expect(expiryLabel(at(-1), now)).toBe('Vencida');
  });

  it('fin de semana gratis muestra el día y la hora de cierre', () => {
    expect(expiryLabel('2026-10-11T23:59:00-04:00', now, { weekend: true })).toBe('Termina dom 11:59 p. m.');
  });
});

describe('daysLeft y tono', () => {
  it('calcula días con decimales', () => {
    expect(daysLeft(at(36), now)).toBeCloseTo(1.5, 5);
    expect(daysLeft(null, now)).toBeNull();
  });

  it('tono según el tipo de vencimiento', () => {
    expect(expiryTone(null, false)).toBe('muted');
    expect(expiryTone(at(10), false)).toBe('amber');
    expect(expiryTone(at(10), true)).toBe('cyan');
  });
});

describe('checkedLabel', () => {
  it('hoy, ayer y hace N días', () => {
    expect(checkedLabel('2026-10-09T13:40:00Z', now)).toBe('hoy 9:40 a. m.');
    expect(checkedLabel('2026-10-08T23:30:00Z', now)).toBe('ayer 7:30 p. m.');
    expect(checkedLabel('2026-10-06T14:00:00Z', now)).toBe('hace 3 d');
  });
});

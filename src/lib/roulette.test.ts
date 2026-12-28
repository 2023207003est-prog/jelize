import { describe, expect, it } from 'vitest';
import { couponCode, pickWeighted } from './roulette';

describe('ruleta', () => {
  const premios = [{ id: 'a', weight: 70 }, { id: 'b', weight: 25 }, { id: 'c', weight: 5 }];
  it('respeta los pesos', () => {
    expect(pickWeighted(premios, () => 0).id).toBe('a');
    expect(pickWeighted(premios, () => 69).id).toBe('a');
    expect(pickWeighted(premios, () => 70).id).toBe('b');
    expect(pickWeighted(premios, () => 99).id).toBe('c');
  });
  it('la distribución real se acerca a los pesos', () => {
    const n = 20000; const c = { a: 0, b: 0, c: 0 } as Record<string, number>;
    for (let i = 0; i < n; i++) c[pickWeighted(premios).id]!++;
    expect(c.c! / n).toBeGreaterThan(0.03);
    expect(c.c! / n).toBeLessThan(0.07);
  });
  it('genera códigos con formato legible', () => {
    expect(couponCode()).toMatch(/^JZ-[A-HJ-NP-Z2-9]{6}$/);
  });
});

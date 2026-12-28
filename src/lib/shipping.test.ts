import { describe, expect, it } from 'vitest';
import { quoteShipping } from './shipping';

describe('quoteShipping', () => {
  it('Lima por zonas', () => {
    expect(quoteShipping('Lima', 'Miraflores').cents).toBe(1000);
    expect(quoteShipping('Lima', 'Los Olivos').cents).toBe(1400);
    expect(quoteShipping('Lima', 'Lurín').cents).toBe(1800);
    expect(quoteShipping('Callao', 'Bellavista').zone).toBe('lima-z2');
  });
  it('provincias por agencia', () => {
    expect(quoteShipping('Puno', 'Juliaca')).toMatchObject({ zone: 'provincia', cents: 2000 });
  });
});

import { describe, expect, it } from 'vitest';
import { buildRoutine, type QuizProduct } from './quiz';

const p = (id: number, routineStep: string, extra: Partial<QuizProduct> = {}): QuizProduct =>
  ({ id, routineStep, timeOfUse: 'ambos', skinTypes: [], concerns: [], stock: 10, slug: `p${id}`, ...extra });

const catalogo = [
  p(1, 'limpieza', { skinTypes: ['grasa'] }), p(2, 'limpieza', { skinTypes: ['seca'] }),
  p(3, 'serum', { concerns: ['acne'], timeOfUse: 'am' }), p(4, 'serum', { concerns: ['arrugas'], timeOfUse: 'pm', slug: 'serum-retinol' }),
  p(5, 'hidratante'), p(6, 'proteccion', { timeOfUse: 'am' }), p(7, 'serum', { concerns: ['manchas'], stock: 0 }),
];

describe('buildRoutine', () => {
  it('elige el limpiador según el tipo de piel', () => {
    expect(buildRoutine(catalogo, { skinType: 'seca', concern: 'acne', sensitivity: 'baja', ageRange: '25-34' }).am[0]).toBe(2);
  });
  it('rutina AM con protector y PM sin protector', () => {
    const r = buildRoutine(catalogo, { skinType: 'grasa', concern: 'acne', sensitivity: 'baja', ageRange: '18-24' });
    expect(r.am).toContain(6);
    expect(r.pm).not.toContain(6);
  });
  it('no recomienda productos sin stock', () => {
    const r = buildRoutine(catalogo, { skinType: 'grasa', concern: 'manchas', sensitivity: 'baja', ageRange: '25-34' });
    expect([...r.am, ...r.pm]).not.toContain(7);
  });
});

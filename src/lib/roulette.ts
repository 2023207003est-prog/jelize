import { randomInt, randomBytes } from 'node:crypto';

/** Elige un premio según su peso con un número aleatorio criptográfico (no manipulable desde el navegador). */
export function pickWeighted<T extends { weight: number }>(items: T[], rnd: (max: number) => number = randomInt): T {
  const total = items.reduce((s, i) => s + i.weight, 0);
  if (total <= 0) throw new Error('No hay premios activos');
  let r = rnd(total);
  for (const item of items) { if (r < item.weight) return item; r -= item.weight; }
  return items[items.length - 1]!;
}

/** Código de cupón legible y único: JZ-7K2M9Q (sin 0, O, 1 ni I para evitar confusiones) */
export function couponCode(prefix = 'JZ'): string {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = randomBytes(6);
  return `${prefix}-` + Array.from(bytes, (b) => abc[b % abc.length]).join('');
}

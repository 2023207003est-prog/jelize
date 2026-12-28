/**
 * Quiz de piel: convierte 4 respuestas en una rutina AM/PM con productos reales del catálogo.
 * Puntúa cada producto según tipo de piel, preocupación y sensibilidad, y elige el mejor por paso.
 */
export type QuizAnswers = { skinType: string; concern: string; sensitivity: 'baja' | 'media' | 'alta'; ageRange: string };
export type QuizProduct = { id: number; routineStep: string; timeOfUse: 'am' | 'pm' | 'ambos'; skinTypes: string[]; concerns: string[]; stock: number; slug: string };

const AM = ['limpieza', 'tonico', 'serum', 'hidratante', 'proteccion'];
const PM = ['limpieza', 'serum', 'ojos', 'hidratante'];

function score(p: QuizProduct, a: QuizAnswers): number {
  let s = 0;
  if (p.skinTypes.includes(a.skinType)) s += 3;
  if (p.concerns.includes(a.concern)) s += 4;
  if (a.sensitivity === 'alta' && p.skinTypes.includes('sensible')) s += 2;
  if (a.sensitivity === 'alta' && /retinol|acido|exfol/.test(p.slug)) s -= 4;
  if ((a.ageRange === '35-44' || a.ageRange === '45+') && p.concerns.includes('arrugas')) s += 2;
  return s;
}

function pick(products: QuizProduct[], a: QuizAnswers, step: string, time: 'am' | 'pm', exclude: Set<number>) {
  const options = products
    .filter((p) => p.routineStep === step && p.stock > 0 && (p.timeOfUse === 'ambos' || p.timeOfUse === time) && !exclude.has(p.id))
    .sort((x, y) => score(y, a) - score(x, a) || x.id - y.id);
  return options[0];
}

export function buildRoutine(products: QuizProduct[], a: QuizAnswers): { am: number[]; pm: number[] } {
  const am: number[] = [];
  for (const step of AM) { const p = pick(products, a, step, 'am', new Set()); if (p) am.push(p.id); }
  const pm: number[] = [];
  // De noche se prefiere un sérum distinto al de la mañana (por ejemplo retinol o péptidos)
  const amSerum = new Set(am.filter((id) => products.find((p) => p.id === id)?.routineStep === 'serum'));
  for (const step of PM) {
    const p = pick(products, a, step, 'pm', step === 'serum' ? amSerum : new Set()) ?? pick(products, a, step, 'pm', new Set());
    if (p) pm.push(p.id);
  }
  return { am, pm };
}

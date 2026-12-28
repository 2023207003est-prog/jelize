/** Formatea céntimos como soles peruanos: 14990 → "S/ 149.90" */
export function soles(cents: number): string {
  return 'S/ ' + (cents / 100).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Convierte soles (texto o número) a céntimos enteros */
export function toCents(value: number | string): number {
  return Math.round(Number(value) * 100);
}

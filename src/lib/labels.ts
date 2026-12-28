export const SKIN_TYPES = { normal: 'Normal', seca: 'Seca', grasa: 'Grasa', mixta: 'Mixta', sensible: 'Sensible' } as const;
export const CONCERNS = {
  acne: 'Acné e imperfecciones', manchas: 'Manchas', arrugas: 'Líneas de expresión', deshidratacion: 'Deshidratación',
  poros: 'Poros y brillo', rojeces: 'Rojeces', opacidad: 'Falta de luminosidad',
} as const;
export const ROUTINE_STEPS = {
  limpieza: 'Limpieza', tonico: 'Tónico y esencia', serum: 'Sérum', hidratante: 'Hidratante', proteccion: 'Protección solar',
  mascarilla: 'Mascarilla', ojos: 'Contorno de ojos', labios: 'Labios', cuerpo: 'Cuerpo', kit: 'Kit',
} as const;
export const ORDER_STATUS = {
  pendiente_pago: 'Pendiente de pago', pagado: 'Pagado', preparando: 'Preparando', enviado: 'Enviado', entregado: 'Entregado', cancelado: 'Cancelado',
} as const;
export const PAYMENT_METHOD = { yape: 'Yape', plin: 'Plin', tarjeta: 'Tarjeta', transferencia: 'Transferencia' } as const;
export const PAYMENT_STATUS = { pendiente: 'Pendiente', por_verificar: 'Por verificar', aprobado: 'Aprobado', rechazado: 'Rechazado' } as const;

export type SkinType = keyof typeof SKIN_TYPES;
export type Concern = keyof typeof CONCERNS;

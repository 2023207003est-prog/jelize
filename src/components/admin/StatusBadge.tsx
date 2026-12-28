import { ORDER_STATUS, PAYMENT_STATUS } from '@/lib/labels';

const O: Record<string, string> = { pendiente_pago: 'bg-gold/15 text-[#7a5d23]', pagado: 'bg-sage/20 text-[#3d4a39]', preparando: 'bg-clay/15 text-clay-dark', enviado: 'bg-[#dbe6f0] text-[#2f4a63]', entregado: 'bg-success/12 text-success', cancelado: 'bg-danger/10 text-danger' };
const P: Record<string, string> = { pendiente: 'bg-sand text-cocoa', por_verificar: 'bg-gold/20 text-[#7a5d23]', aprobado: 'bg-success/12 text-success', rechazado: 'bg-danger/10 text-danger' };

export const OrderBadge = ({ s }: { s: keyof typeof ORDER_STATUS }) => <span className={`badge ${O[s]}`}>{ORDER_STATUS[s]}</span>;
export const PaymentBadge = ({ s }: { s: keyof typeof PAYMENT_STATUS }) => <span className={`badge ${P[s]}`}>{PAYMENT_STATUS[s]}</span>;

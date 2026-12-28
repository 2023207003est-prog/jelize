import Link from 'next/link';
import type { Order } from '@/db/schema';
import { ORDER_STATUS } from '@/lib/labels';
import { soles } from '@/lib/money';

const COLOR: Record<string, string> = { entregado: 'bg-success/10 text-success', cancelado: 'bg-danger/10 text-danger', pendiente_pago: 'bg-gold/15 text-cocoa', enviado: 'bg-sage/20 text-cocoa' };

export function OrderRow({ o }: { o: Order }) {
  return (
    <Link href={`/pedido/${o.code}`} className="flex flex-wrap items-center gap-4 rounded-2xl border border-sand bg-white px-5 py-4 transition hover:border-linen hover:shadow-sm">
      <span className="font-semibold">{o.code}</span>
      <span className="text-sm text-taupe">{o.createdAt.toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
      <span className={`badge ${COLOR[o.status] ?? 'bg-cream text-cocoa'}`}>{ORDER_STATUS[o.status]}</span>
      <span className="ml-auto font-bold">{soles(o.totalCents)}</span>
    </Link>
  );
}

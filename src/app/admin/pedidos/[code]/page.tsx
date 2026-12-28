import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { ArrowLeft } from 'lucide-react';
import { OrderControls } from '@/components/admin/OrderControls';
import { OrderBadge, PaymentBadge } from '@/components/admin/StatusBadge';
import { db } from '@/db';
import { orderItems, orders } from '@/db/schema';
import { PAYMENT_METHOD } from '@/lib/labels';
import { soles } from '@/lib/money';

export default async function AdminOrder({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [o] = await db.select().from(orders).where(eq(orders.code, code)).limit(1);
  if (!o) notFound();
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
  return (
    <div className="max-w-5xl">
      <Link href="/admin/pedidos" className="flex items-center gap-1 text-sm font-semibold text-taupe hover:text-espresso"><ArrowLeft size={15} /> Pedidos</Link>
      <div className="mt-3 flex flex-wrap items-center gap-3"><h1 className="text-5xl">{o.code}</h1><OrderBadge s={o.status} /><PaymentBadge s={o.paymentStatus} /></div>
      <p className="mt-1 text-sm text-taupe">{o.createdAt.toLocaleString('es-PE', { dateStyle: 'full', timeStyle: 'short', timeZone: 'America/Lima' })}</p>
      <div className="mt-8 grid gap-5 md:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <section className="card p-6"><h2 className="font-display text-2xl">Productos</h2>
            <ul className="mt-4 divide-y divide-sand">{items.map((i) => <li key={i.id} className="flex items-center gap-4 py-3 text-sm"><Image src={i.image} alt="" width={44} height={54} className="h-14 w-11 rounded-lg object-cover" /><span className="flex-1">{i.name}<span className="block text-xs text-taupe">{soles(i.unitPriceCents)} × {i.quantity}</span></span><b>{soles(i.lineTotalCents)}</b></li>)}</ul>
            <dl className="mt-4 space-y-1.5 border-t border-sand pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-taupe">Subtotal</dt><dd>{soles(o.subtotalCents)}</dd></div>
              {o.promoDiscountCents > 0 && <div className="flex justify-between text-success"><dt>Promociones ({o.appliedPromotions.join(', ')})</dt><dd>– {soles(o.promoDiscountCents)}</dd></div>}
              {o.couponDiscountCents > 0 && <div className="flex justify-between text-success"><dt>Cupón {o.couponCode}</dt><dd>– {soles(o.couponDiscountCents)}</dd></div>}
              <div className="flex justify-between"><dt className="text-taupe">Envío ({o.shippingZone})</dt><dd>{o.shippingCents ? soles(o.shippingCents) : 'Gratis'}</dd></div>
              <div className="flex justify-between border-t border-sand pt-2 text-base font-bold"><dt>Total</dt><dd>{soles(o.totalCents)}</dd></div>
            </dl></section>
          {o.notes && <section className="card p-6"><h2 className="font-display text-2xl">Notas del cliente</h2><p className="mt-2 text-sm text-cocoa">{o.notes}</p></section>}
        </div>
        <aside className="space-y-5">
          <section className="card p-6"><OrderControls id={o.id} status={o.status} paymentStatus={o.paymentStatus} /></section>
          <section className="card space-y-1 p-6 text-sm"><h2 className="mb-2 font-display text-2xl">Cliente</h2><p className="font-semibold">{o.name}</p><p>{o.email}</p><p>{o.phone} · DNI {o.dni}</p><p className="pt-2">{o.address}</p><p>{o.district}, {o.department}</p>{o.reference && <p className="text-taupe">Ref.: {o.reference}</p>}</section>
          <section className="card space-y-1 p-6 text-sm"><h2 className="mb-2 font-display text-2xl">Pago</h2><p>{PAYMENT_METHOD[o.paymentMethod]}</p><p className="text-taupe">N.º de operación: <b className="text-espresso">{o.paymentRef ?? '—'}</b></p></section>
        </aside>
      </div>
    </div>
  );
}

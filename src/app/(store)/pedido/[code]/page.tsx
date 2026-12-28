import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import QRCode from 'qrcode';
import { Check, Clock, Package, PartyPopper, Truck } from 'lucide-react';
import { db } from '@/db';
import { orderItems, orders } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from '@/lib/labels';
import { soles } from '@/lib/money';
import { PaymentReport } from '@/components/cart/PaymentReport';

export const metadata: Metadata = { title: 'Tu pedido', robots: { index: false } };

const PASOS = [['pendiente_pago', 'Pedido recibido', Clock], ['pagado', 'Pago confirmado', Check], ['preparando', 'Preparando', Package], ['enviado', 'En camino', Truck], ['entregado', 'Entregado', PartyPopper]] as const;

export default async function OrderPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ t?: string }> }) {
  const [{ code }, { t }] = await Promise.all([params, searchParams]);
  const [order] = await db.select().from(orders).where(eq(orders.code, code.toUpperCase())).limit(1);
  const user = await getCurrentUser();
  // Acceso: enlace con token secreto, dueño del pedido o administrador
  if (!order || !(order.accessToken === t || (user && (user.id === order.userId || user.role === 'admin')))) notFound();
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  const digital = order.paymentMethod !== 'tarjeta';
  const needsPayment = digital && order.paymentStatus === 'pendiente' && order.status !== 'cancelado';
  const qr = needsPayment && (order.paymentMethod === 'yape' || order.paymentMethod === 'plin')
    ? await QRCode.toDataURL(`${order.paymentMethod.toUpperCase()}|${process.env.NEXT_PUBLIC_YAPE_NUMERO}|${(order.totalCents / 100).toFixed(2)}|${order.code}`, { width: 360, margin: 1, color: { dark: '#2B211C', light: '#FFFFFF' } })
    : null;
  const idx = order.status === 'cancelado' ? -1 : PASOS.findIndex(([s]) => s === order.status);

  return (
    <div className="container-x max-w-5xl py-12">
      <div className="text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success/10 text-success"><Check size={30} /></div>
        <p className="eyebrow mt-5">Pedido {order.code}</p>
        <h1 className="mt-2 text-5xl">{order.status === 'cancelado' ? 'Pedido cancelado' : `¡Gracias, ${order.name.split(' ')[0]}!`}</h1>
        <p className="mt-3 text-cocoa">Enviamos la confirmación a <b>{order.email}</b>. Guarda este enlace para seguir tu pedido.</p>
      </div>

      {idx >= 0 && (
        <ol className="mx-auto mt-12 grid max-w-3xl grid-cols-5">
          {PASOS.map(([s, l, Icon], i) => (
            <li key={s} className="relative flex flex-col items-center text-center">
              {i > 0 && <span className={`absolute right-1/2 top-5 h-0.5 w-full ${i <= idx ? 'bg-espresso' : 'bg-sand'}`} />}
              <span className={`relative z-10 grid h-10 w-10 place-items-center rounded-full ${i <= idx ? 'bg-espresso text-ivory' : 'bg-sand text-taupe'}`}><Icon size={17} /></span>
              <span className={`mt-2 text-xs font-semibold ${i <= idx ? 'text-espresso' : 'text-taupe'}`}>{l}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-12 grid gap-6 md:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {needsPayment && (
            <section className="card border-2 border-clay/40 p-7">
              <h2 className="font-display text-3xl">Completa tu pago con {PAYMENT_METHOD[order.paymentMethod]}</h2>
              <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-center">
                {qr ? <Image src={qr} alt={`QR de ${order.paymentMethod}`} width={180} height={180} className="rounded-2xl border border-sand" unoptimized /> : null}
                <div className="space-y-2 text-sm text-cocoa">
                  {order.paymentMethod === 'transferencia' ? <>
                    <p><b>BCP</b> Cta. cte. soles 194-2345678-0-12 · CCI 002-194-002345678012-95</p>
                    <p><b>Interbank</b> Cta. cte. soles 200-3001234567 · CCI 003-200-003001234567-41</p>
                    <p>Titular: <b>{process.env.NEXT_PUBLIC_YAPE_TITULAR}</b> · RUC 20612345678</p>
                  </> : <>
                    <p>1. Abre {PAYMENT_METHOD[order.paymentMethod]} y escanea el QR, o envía al número <b className="text-espresso">{process.env.NEXT_PUBLIC_YAPE_NUMERO}</b></p>
                    <p>2. Titular: <b>{process.env.NEXT_PUBLIC_YAPE_TITULAR}</b></p>
                  </>}
                  <p className="text-lg">Monto exacto: <b className="text-espresso">{soles(order.totalCents)}</b></p>
                </div>
              </div>
              <PaymentReport code={order.code} token={order.accessToken} />
            </section>
          )}
          {order.paymentStatus === 'por_verificar' && <p className="rounded-2xl bg-gold/15 p-5 text-sm font-semibold text-cocoa">⏳ Recibimos tu número de operación ({order.paymentRef}). Estamos verificando el pago; te avisaremos por correo.</p>}
          <section className="card p-7">
            <h2 className="font-display text-3xl">Productos</h2>
            <ul className="mt-5 divide-y divide-sand">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 py-4">
                  <div className="relative h-16 w-14 overflow-hidden rounded-xl bg-cream"><Image src={i.image} alt="" fill sizes="56px" className="object-cover" /></div>
                  <span className="flex-1 text-sm font-medium">{i.name} <span className="text-taupe">× {i.quantity}</span></span>
                  <span className="text-sm font-semibold">{soles(i.lineTotalCents)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <aside className="card h-fit space-y-3 p-7 text-sm">
          <h2 className="font-display text-3xl">Detalle</h2>
          <Row l="Estado" v={ORDER_STATUS[order.status]} /><Row l="Pago" v={`${PAYMENT_METHOD[order.paymentMethod]} · ${PAYMENT_STATUS[order.paymentStatus]}`} />
          <Row l="Entrega" v={`${order.district}, ${order.department}`} /><p className="text-taupe">{order.address}</p>
          <div className="space-y-2 border-t border-sand pt-3">
            <Row l="Subtotal" v={soles(order.subtotalCents)} />
            {order.promoDiscountCents > 0 && <Row l="Promociones" v={`– ${soles(order.promoDiscountCents)}`} />}
            {order.couponDiscountCents > 0 && <Row l={`Cupón ${order.couponCode}`} v={`– ${soles(order.couponDiscountCents)}`} />}
            <Row l="Envío" v={order.shippingCents ? soles(order.shippingCents) : 'Gratis'} />
            <div className="flex justify-between border-t border-sand pt-3 text-base font-bold"><span>Total</span><span>{soles(order.totalCents)}</span></div>
          </div>
          <Link href="/tienda" className="btn-outline mt-4 w-full">Seguir comprando</Link>
        </aside>
      </div>
    </div>
  );
}
function Row({ l, v }: { l: string; v: string }) { return <div className="flex justify-between gap-4"><span className="text-taupe">{l}</span><span className="text-right font-medium">{v}</span></div>; }

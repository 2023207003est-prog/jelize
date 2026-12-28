import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { orders } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';

/** Exporta los pedidos a CSV (abre en Excel con tildes correctas gracias al BOM UTF-8) */
export async function GET() {
  const user = await getCurrentUser();
  if (user?.role !== 'admin') return new Response('No autorizado', { status: 403 });
  const rows = await db.select().from(orders).orderBy(desc(orders.createdAt));
  const head = ['codigo', 'fecha', 'cliente', 'correo', 'celular', 'dni', 'departamento', 'distrito', 'metodo_pago', 'estado_pago', 'estado', 'subtotal', 'descuentos', 'envio', 'total', 'cupon'];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = rows.map((o) => [o.code, o.createdAt.toISOString(), o.name, o.email, o.phone, o.dni, o.department, o.district, o.paymentMethod, o.paymentStatus, o.status, o.subtotalCents / 100, (o.promoDiscountCents + o.couponDiscountCents) / 100, o.shippingCents / 100, o.totalCents / 100, o.couponCode].map(esc).join(';'));
  return new Response('\ufeff' + [head.join(';'), ...lines].join('\r\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="pedidos-jelize-${new Date().toISOString().slice(0, 10)}.csv"` } });
}

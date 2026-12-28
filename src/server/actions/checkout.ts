'use server';
import { randomBytes } from 'node:crypto';
import { and, eq, gte, sql } from 'drizzle-orm';
import { db } from '@/db';
import { couponRedemptions, coupons, inventoryMovements, orderItems, orders, products } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { checkoutSchema } from '@/lib/validators';
import { quoteCart } from '@/server/pricing';

export type CheckoutResult = { ok: true; code: string; token: string } | { ok: false; message: string; errors?: Record<string, string> };

class CheckoutError extends Error {}

/**
 * Crea el pedido en una sola transacción:
 * recalcula precios en el servidor, bloquea el stock (SELECT ... FOR UPDATE), descuenta inventario,
 * registra el uso del cupón y guarda el pedido. Si algo falla, no se guarda nada.
 */
export async function placeOrder(input: unknown): Promise<CheckoutResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: 'Revisa los datos marcados', errors: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const d = parsed.data;
  const user = await getCurrentUser();

  try {
    const order = await db.transaction(async (tx) => {
      // Bloquea las filas de los productos para evitar sobreventa con compras simultáneas
      await tx.execute(sql`select id from products where id in (${sql.join(d.items.map((i) => sql`${i.productId}`), sql`, `)}) for update`);
      const quote = await quoteCart({ items: d.items, couponCode: d.couponCode || undefined, department: d.department, district: d.district, userId: user?.id, email: d.email }, tx);
      if (quote.issues.length) throw new CheckoutError(quote.issues[0]!);
      if (d.couponCode && !quote.couponApplied) throw new CheckoutError(quote.couponError ?? 'El cupón no es válido');

      const code = await nextOrderCode(tx);
      const isCard = d.paymentMethod === 'tarjeta';
      const [o] = await tx.insert(orders).values({
        code, accessToken: randomBytes(24).toString('hex'), userId: user?.id ?? null, email: d.email, name: d.name, phone: d.phone, dni: d.dni,
        department: d.department, district: d.district, address: d.address, reference: d.reference || null, shippingZone: quote.shipping.zone,
        // Pago con tarjeta: pasarela en modo demostración (aprobado). Yape, Plin y transferencia: el cliente envía el n.º de operación.
        status: isCard ? 'pagado' : 'pendiente_pago', paymentMethod: d.paymentMethod, paymentStatus: isCard ? 'aprobado' : 'pendiente',
        paymentRef: isCard ? `DEMO-${randomBytes(4).toString('hex').toUpperCase()}` : null,
        subtotalCents: quote.subtotalCents, promoDiscountCents: quote.promoDiscountCents, couponDiscountCents: quote.couponDiscountCents,
        shippingCents: quote.shippingCents, totalCents: quote.totalCents, couponCode: quote.couponCode ?? null, appliedPromotions: quote.appliedPromotions, notes: d.notes || null,
      }).returning();

      await tx.insert(orderItems).values(quote.items.map((l) => ({ orderId: o!.id, productId: l.productId, name: l.name, image: l.image, unitPriceCents: l.unitPriceCents, quantity: l.quantity, lineTotalCents: l.lineTotalCents - l.discountCents })));
      for (const l of quote.items) {
        const updated = await tx.update(products).set({ stock: sql`${products.stock} - ${l.quantity}` }).where(and(eq(products.id, l.productId), gte(products.stock, l.quantity))).returning({ id: products.id });
        if (!updated.length) throw new CheckoutError(`Ya no hay stock suficiente de ${l.name}`);
      }
      await tx.insert(inventoryMovements).values(quote.items.map((l) => ({ productId: l.productId, delta: -l.quantity, reason: 'venta', orderId: o!.id })));
      if (quote.couponId) {
        await tx.update(coupons).set({ usedCount: sql`${coupons.usedCount} + 1` }).where(eq(coupons.id, quote.couponId));
        await tx.insert(couponRedemptions).values({ couponId: quote.couponId, userId: user?.id ?? null, email: d.email, orderId: o!.id });
      }
      return o!;
    });
    return { ok: true, code: order.code, token: order.accessToken };
  } catch (e) {
    if (e instanceof CheckoutError) return { ok: false, message: e.message };
    console.error('placeOrder', e);
    return { ok: false, message: 'No pudimos procesar tu pedido. Inténtalo de nuevo en unos segundos.' };
  }
}

async function nextOrderCode(tx: Parameters<Parameters<typeof db.transaction>[0]>[0]) {
  const res = await tx.execute<{ n: number }>(sql`select coalesce(max(substring(code from 4)::int), 10000) + 1 as n from orders`);
  return `JZ-${res.rows[0]!.n}`;
}

/** El cliente informa el número de operación de Yape, Plin o transferencia */
export async function reportPayment(code: string, token: string, reference: string): Promise<{ ok: boolean; message: string }> {
  const ref = reference.trim();
  if (!/^[A-Za-z0-9-]{4,20}$/.test(ref)) return { ok: false, message: 'El número de operación debe tener entre 4 y 20 caracteres' };
  const user = await getCurrentUser();
  const [o] = await db.select().from(orders).where(eq(orders.code, code)).limit(1);
  if (!o || (o.accessToken !== token && o.userId !== user?.id)) return { ok: false, message: 'Pedido no encontrado' };
  if (o.paymentStatus === 'aprobado') return { ok: false, message: 'Este pedido ya está pagado' };
  await db.update(orders).set({ paymentRef: ref, paymentStatus: 'por_verificar', updatedAt: new Date() }).where(eq(orders.id, o.id));
  return { ok: true, message: 'Recibimos tu número de operación. Verificaremos el pago en unos minutos.' };
}


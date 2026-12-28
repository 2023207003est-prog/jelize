import 'server-only';
import { and, count, eq, inArray, sql } from 'drizzle-orm';
import { db, type Tx } from '@/db';
import { couponRedemptions, coupons, products } from '@/db/schema';
import { calculatePricing, type PricingCoupon } from '@/lib/pricing';
import { quoteShipping } from '@/lib/shipping';
import { getActivePromotions } from './catalog';

export type QuoteInput = { items: { productId: number; quantity: number }[]; couponCode?: string; department?: string; district?: string; userId?: string | null; email?: string };

/** Valida un cupón: vigencia, usos totales, usos por cliente y si es personal (ruleta) */
export async function validateCoupon(code: string, userId: string | null | undefined, email: string | undefined, conn: typeof db | Tx = db): Promise<{ coupon?: PricingCoupon & { id: number }; error?: string }> {
  const [c] = await conn.select().from(coupons).where(sql`upper(${coupons.code}) = ${code.trim().toUpperCase()}`).limit(1);
  if (!c || !c.active) return { error: 'El cupón no existe o no está activo' };
  if (c.expiresAt && c.expiresAt < new Date()) return { error: 'El cupón ya venció' };
  if (c.maxUses !== null && c.usedCount >= c.maxUses) return { error: 'El cupón ya alcanzó su límite de usos' };
  if (c.userId && c.userId !== userId) return { error: c.source === 'ruleta' ? 'Este cupón es personal: inicia sesión con la cuenta que lo ganó' : 'Este cupón es personal' };
  if (userId || email) {
    const [{ n } = { n: 0 }] = await conn.select({ n: count() }).from(couponRedemptions)
      .where(and(eq(couponRedemptions.couponId, c.id), userId ? eq(couponRedemptions.userId, userId) : eq(couponRedemptions.email, email!.toLowerCase())));
    if (n >= c.perUserLimit) return { error: 'Ya usaste este cupón' };
  }
  return { coupon: { id: c.id, code: c.code, type: c.type, value: c.value, minSubtotalCents: c.minSubtotalCents } };
}

/** Cotiza el carrito con precios, stock y promociones reales de la BD (nunca confía en el navegador) */
export async function quoteCart(input: QuoteInput, conn: typeof db | Tx = db) {
  const ids = [...new Set(input.items.map((i) => i.productId))];
  const rows = ids.length ? await conn.select({ id: products.id, name: products.name, categoryId: products.categoryId, priceCents: products.priceCents, stock: products.stock, image: products.image, slug: products.slug, active: products.active }).from(products).where(inArray(products.id, ids)) : [];
  const issues: string[] = [];
  const lines = input.items.flatMap((i) => {
    const p = rows.find((r) => r.id === i.productId);
    if (!p || !p.active) { issues.push('Un producto ya no está disponible y se quitó del carrito'); return []; }
    if (p.stock < i.quantity) issues.push(p.stock === 0 ? `${p.name} está agotado` : `Solo quedan ${p.stock} unidades de ${p.name}`);
    return [{ productId: p.id, categoryId: p.categoryId, name: p.name, unitPriceCents: p.priceCents, quantity: Math.min(i.quantity, Math.max(p.stock, 0)) }].filter((l) => l.quantity > 0);
  });
  const ship = quoteShipping(input.department ?? 'Lima', input.district ?? '');
  let coupon: (PricingCoupon & { id: number }) | undefined, couponError: string | undefined;
  if (input.couponCode) ({ coupon, error: couponError } = await validateCoupon(input.couponCode, input.userId, input.email, conn));
  const promos = await getActivePromotions();
  const result = calculatePricing({ lines, promotions: promos, coupon, baseShippingCents: ship.cents });
  const freeShippingPromo = promos.find((p) => p.type === 'envio_gratis_desde');
  return {
    ...result, couponError: couponError ?? result.couponError, couponId: result.couponApplied ? coupon?.id : undefined, couponCode: result.couponApplied ? coupon?.code : undefined,
    shipping: ship, issues, freeShippingThresholdCents: freeShippingPromo?.minSubtotalCents ?? null,
    items: result.lines.map((l) => ({ ...l, image: rows.find((r) => r.id === l.productId)!.image, slug: rows.find((r) => r.id === l.productId)!.slug, stock: rows.find((r) => r.id === l.productId)!.stock })),
  };
}
export type CartQuote = Awaited<ReturnType<typeof quoteCart>>;

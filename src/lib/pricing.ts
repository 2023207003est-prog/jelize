/**
 * Motor de precios de JELIZÉ (función pura, sin acceso a BD: fácil de probar).
 * Orden: 1) promociones automáticas por línea, 2) cupón sobre el subtotal con descuento, 3) envío.
 */
export type PricingLine = { productId: number; categoryId: number; name: string; unitPriceCents: number; quantity: number };
export type PricingPromotion = {
  id: number; name: string; type: 'porcentaje_categoria' | 'lleva_x_paga_y' | 'envio_gratis_desde';
  categoryId: number | null; percent: number | null; buyQty: number | null; payQty: number | null; minSubtotalCents: number | null;
};
export type PricingCoupon = { code: string; type: 'porcentaje' | 'monto_fijo' | 'envio_gratis'; value: number; minSubtotalCents: number };
export type PricingResult = {
  subtotalCents: number; promoDiscountCents: number; couponDiscountCents: number; shippingCents: number; totalCents: number;
  appliedPromotions: string[]; couponApplied: boolean; couponError?: string; freeShipping: boolean;
  lines: (PricingLine & { lineTotalCents: number; discountCents: number })[];
};

export function calculatePricing(input: {
  lines: PricingLine[]; promotions: PricingPromotion[]; coupon?: PricingCoupon | null; baseShippingCents: number;
}): PricingResult {
  const lines = input.lines.map((l) => ({ ...l, lineTotalCents: l.unitPriceCents * l.quantity, discountCents: 0 }));
  const subtotalCents = lines.reduce((s, l) => s + l.lineTotalCents, 0);
  const applied = new Set<string>();

  // 1) Promociones por línea: se toma el mayor descuento posible por línea (no se acumulan entre sí)
  for (const promo of input.promotions) {
    if (promo.type === 'porcentaje_categoria' && promo.percent) {
      for (const l of lines) {
        if (promo.categoryId !== null && l.categoryId !== promo.categoryId) continue;
        const d = Math.round((l.lineTotalCents * promo.percent) / 100);
        if (d > l.discountCents) { l.discountCents = d; applied.add(promo.name); }
      }
    }
    if (promo.type === 'lleva_x_paga_y' && promo.buyQty && promo.payQty !== null && promo.buyQty > promo.payQty) {
      // Se agrupan las unidades de la categoría: las más baratas salen gratis
      const units = lines.filter((l) => promo.categoryId === null || l.categoryId === promo.categoryId)
        .flatMap((l) => Array.from({ length: l.quantity }, () => l))
        .sort((a, b) => a.unitPriceCents - b.unitPriceCents);
      const free = Math.floor(units.length / promo.buyQty) * (promo.buyQty - promo.payQty);
      const perLine = new Map<number, number>();
      units.slice(0, free).forEach((l) => perLine.set(l.productId, (perLine.get(l.productId) ?? 0) + l.unitPriceCents));
      for (const l of lines) {
        const d = perLine.get(l.productId) ?? 0;
        if (d > l.discountCents) { l.discountCents = d; applied.add(promo.name); }
      }
    }
  }
  const promoDiscountCents = lines.reduce((s, l) => s + l.discountCents, 0);
  const afterPromo = subtotalCents - promoDiscountCents;

  // 2) Cupón
  let couponDiscountCents = 0, couponApplied = false, couponError: string | undefined, couponFreeShipping = false;
  const c = input.coupon;
  if (c) {
    if (afterPromo < c.minSubtotalCents) couponError = `Este cupón requiere una compra mínima de S/ ${(c.minSubtotalCents / 100).toFixed(2)}`;
    else {
      couponApplied = true;
      if (c.type === 'porcentaje') couponDiscountCents = Math.round((afterPromo * c.value) / 100);
      if (c.type === 'monto_fijo') couponDiscountCents = Math.min(c.value, afterPromo);
      if (c.type === 'envio_gratis') couponFreeShipping = true;
    }
  }

  // 3) Envío
  const freeOver = input.promotions.find((p) => p.type === 'envio_gratis_desde' && p.minSubtotalCents !== null && afterPromo >= p.minSubtotalCents);
  if (freeOver) applied.add(freeOver.name);
  const freeShipping = subtotalCents > 0 && (couponFreeShipping || Boolean(freeOver));
  const shippingCents = subtotalCents === 0 || freeShipping ? 0 : input.baseShippingCents;

  const totalCents = Math.max(0, afterPromo - couponDiscountCents) + shippingCents;
  return { subtotalCents, promoDiscountCents, couponDiscountCents, shippingCents, totalCents, appliedPromotions: [...applied], couponApplied, couponError, freeShipping, lines };
}

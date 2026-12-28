import { describe, expect, it } from 'vitest';
import { calculatePricing, type PricingPromotion } from './pricing';

const serum = (id: number, price: number, qty = 1) => ({ productId: id, categoryId: 3, name: `Sérum ${id}`, unitPriceCents: price, quantity: qty });
const crema = { productId: 99, categoryId: 4, name: 'Crema', unitPriceCents: 8990, quantity: 1 };
const tresPorDos: PricingPromotion = { id: 1, name: '3x2 en sérums', type: 'lleva_x_paga_y', categoryId: 3, percent: null, buyQty: 3, payQty: 2, minSubtotalCents: null };
const envioGratis: PricingPromotion = { id: 2, name: 'Envío gratis desde S/ 149', type: 'envio_gratis_desde', categoryId: null, percent: null, buyQty: null, payQty: null, minSubtotalCents: 14900 };
const veintePct: PricingPromotion = { id: 3, name: '20% en hidratantes', type: 'porcentaje_categoria', categoryId: 4, percent: 20, buyQty: null, payQty: null, minSubtotalCents: null };

describe('calculatePricing', () => {
  it('suma subtotal y envío sin promociones', () => {
    const r = calculatePricing({ lines: [crema], promotions: [], baseShippingCents: 1000 });
    expect(r).toMatchObject({ subtotalCents: 8990, shippingCents: 1000, totalCents: 9990 });
  });

  it('3x2: regala la unidad más barata de la categoría', () => {
    const r = calculatePricing({ lines: [serum(1, 7990), serum(2, 6990), serum(3, 5990)], promotions: [tresPorDos], baseShippingCents: 1000 });
    expect(r.promoDiscountCents).toBe(5990);
    expect(r.appliedPromotions).toContain('3x2 en sérums');
  });

  it('3x2 con 6 unidades regala 2', () => {
    const r = calculatePricing({ lines: [serum(1, 5000, 6)], promotions: [tresPorDos], baseShippingCents: 0 });
    expect(r.promoDiscountCents).toBe(10000);
  });

  it('no aplica 3x2 a otras categorías', () => {
    const r = calculatePricing({ lines: [{ ...crema, quantity: 3 }], promotions: [tresPorDos], baseShippingCents: 0 });
    expect(r.promoDiscountCents).toBe(0);
  });

  it('porcentaje por categoría', () => {
    const r = calculatePricing({ lines: [crema, serum(1, 5000)], promotions: [veintePct], baseShippingCents: 0 });
    expect(r.promoDiscountCents).toBe(1798);
  });

  it('envío gratis desde el monto mínimo (después de promociones)', () => {
    const r = calculatePricing({ lines: [crema, { ...crema, productId: 98 }], promotions: [envioGratis], baseShippingCents: 1400 });
    expect(r.freeShipping).toBe(true);
    expect(r.shippingCents).toBe(0);
  });

  it('cupón porcentaje sobre el subtotal con promociones', () => {
    const r = calculatePricing({ lines: [crema], promotions: [veintePct], coupon: { code: 'X', type: 'porcentaje', value: 10, minSubtotalCents: 0 }, baseShippingCents: 1000 });
    expect(r.couponDiscountCents).toBe(719); // 10 % de 71.92
    expect(r.totalCents).toBe(8990 - 1798 - 719 + 1000);
  });

  it('rechaza cupón si no llega al mínimo', () => {
    const r = calculatePricing({ lines: [crema], promotions: [], coupon: { code: 'X', type: 'monto_fijo', value: 2000, minSubtotalCents: 15000 }, baseShippingCents: 1000 });
    expect(r.couponApplied).toBe(false);
    expect(r.couponError).toMatch(/mínima/);
  });

  it('cupón de envío gratis y monto fijo que no deja el total negativo', () => {
    expect(calculatePricing({ lines: [crema], promotions: [], coupon: { code: 'E', type: 'envio_gratis', value: 0, minSubtotalCents: 0 }, baseShippingCents: 1800 }).shippingCents).toBe(0);
    expect(calculatePricing({ lines: [crema], promotions: [], coupon: { code: 'F', type: 'monto_fijo', value: 99999, minSubtotalCents: 0 }, baseShippingCents: 0 }).totalCents).toBe(0);
  });
});

'use client';
import { useEffect, useState } from 'react';
import type { CartItem } from '@/store/cart';

export type QuoteResponse = {
  subtotalCents: number; promoDiscountCents: number; couponDiscountCents: number; shippingCents: number; totalCents: number;
  appliedPromotions: string[]; couponApplied: boolean; couponError?: string; couponCode?: string; freeShipping: boolean;
  shipping: { zone: string; label: string; cents: number; eta: string }; issues: string[]; freeShippingThresholdCents: number | null;
  items: { productId: number; name: string; quantity: number; unitPriceCents: number; lineTotalCents: number; discountCents: number; image: string; slug: string; stock: number }[];
};

/** Pide al servidor la cotización real del carrito (promos, cupón, envío) con un pequeño retardo */
export function useQuote(items: CartItem[], extra: { couponCode?: string; department?: string; district?: string; email?: string } = {}) {
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const key = JSON.stringify({ i: items.map((i) => [i.productId, i.quantity]), ...extra });
  useEffect(() => {
    if (!items.length) { setQuote(null); return; }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/cart/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: key, signal: ctrl.signal });
        if (res.ok) setQuote(await res.json());
      } catch { /* petición cancelada */ } finally { setLoading(false); }
    }, 180);
    return () => { clearTimeout(t); ctrl.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return { quote, loading };
}

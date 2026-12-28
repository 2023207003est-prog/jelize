'use client';
import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { AddToCartButton } from './AddToCartButton';

type P = { id: number; slug: string; name: string; image: string; priceCents: number; size: string; stock: number };

export function BuyBox({ product }: { product: P }) {
  const [qty, setQty] = useState(1);
  return (
    <div className="flex gap-3">
      <div className="flex items-center rounded-full border border-linen bg-white">
        <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-4 py-3.5 hover:text-clay" aria-label="Restar"><Minus size={15} /></button>
        <span className="w-8 text-center font-semibold" aria-live="polite">{qty}</span>
        <button onClick={() => setQty((q) => Math.min(10, product.stock, q + 1))} className="px-4 py-3.5 hover:text-clay" aria-label="Sumar"><Plus size={15} /></button>
      </div>
      <AddToCartButton product={product} quantity={qty} variant="full" className="flex-1" />
    </div>
  );
}

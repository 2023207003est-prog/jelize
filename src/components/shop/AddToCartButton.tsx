'use client';
import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { useCart } from '@/store/cart';

type P = { id: number; slug: string; name: string; image: string; priceCents: number; size: string; stock: number };

export function AddToCartButton({ product, quantity = 1, variant = 'icon', className = '' }: { product: P; quantity?: number; variant?: 'icon' | 'full'; className?: string }) {
  const add = useCart((s) => s.add);
  const [done, setDone] = useState(false);
  const agotado = product.stock <= 0;
  const onClick = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    add({ productId: product.id, slug: product.slug, name: product.name, image: product.image, priceCents: product.priceCents, size: product.size }, quantity);
    setDone(true); setTimeout(() => setDone(false), 1400);
  };
  if (variant === 'icon') return (
    <button onClick={onClick} disabled={agotado} aria-label={`Agregar ${product.name} al carrito`}
      className={`grid h-11 w-11 place-items-center rounded-full bg-espresso text-ivory shadow-lg transition hover:scale-105 hover:bg-clay disabled:bg-taupe ${className}`}>
      {done ? <Check size={18} /> : <Plus size={18} />}
    </button>
  );
  return (
    <button onClick={onClick} disabled={agotado} className={`btn-primary ${className}`}>
      {agotado ? 'Agotado' : done ? <><Check size={18} /> Agregado</> : 'Agregar al carrito'}
    </button>
  );
}

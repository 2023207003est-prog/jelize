'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CartItem = { productId: number; slug: string; name: string; image: string; priceCents: number; quantity: number; size: string };

type CartState = {
  items: CartItem[];
  open: boolean;
  add: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  setQty: (productId: number, quantity: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
};

/** Carrito guardado en el navegador. Los precios reales siempre los recalcula el servidor. */
export const useCart = create<CartState>()(persist((set) => ({
  items: [],
  open: false,
  add: (item, quantity = 1) => set((s) => {
    const found = s.items.find((i) => i.productId === item.productId);
    const items = found
      ? s.items.map((i) => (i.productId === item.productId ? { ...i, ...item, quantity: Math.min(10, i.quantity + quantity) } : i))
      : [...s.items, { ...item, quantity }];
    return { items, open: true };
  }),
  setQty: (productId, quantity) => set((s) => ({ items: s.items.map((i) => (i.productId === productId ? { ...i, quantity: Math.max(1, Math.min(10, quantity)) } : i)) })),
  remove: (productId) => set((s) => ({ items: s.items.filter((i) => i.productId !== productId) })),
  clear: () => set({ items: [] }),
  setOpen: (open) => set({ open }),
}), { name: 'jelize-cart', partialize: (s) => ({ items: s.items }) }));

export const cartCount = (items: CartItem[]) => items.reduce((n, i) => n + i.quantity, 0);

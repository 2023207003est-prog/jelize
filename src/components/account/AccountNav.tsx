'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Gift, Heart, LayoutGrid, Package } from 'lucide-react';

const L = [['/cuenta', 'Resumen', LayoutGrid], ['/cuenta/pedidos', 'Mis pedidos', Package], ['/cuenta/favoritos', 'Favoritos', Heart], ['/cuenta/cupones', 'Mis cupones', Gift]] as const;

export function AccountNav() {
  const path = usePathname();
  return <nav className="flex gap-1 overflow-x-auto lg:flex-col">{L.map(([h, l, I]) => <Link key={h} href={h} className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold ${path === h ? 'bg-espresso text-ivory' : 'text-cocoa hover:bg-cream'}`}><I size={17} />{l}</Link>)}</nav>;
}

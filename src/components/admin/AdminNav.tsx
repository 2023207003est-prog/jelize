'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, BookOpen, Gift, MessageSquareText, Package, Percent, ShoppingCart, Tag, Users } from 'lucide-react';

const L = [
  ['/admin', 'Dashboard', BarChart3], ['/admin/pedidos', 'Pedidos', ShoppingCart], ['/admin/productos', 'Productos', Package], ['/admin/cupones', 'Cupones', Tag],
  ['/admin/promociones', 'Promociones', Percent], ['/admin/ruleta', 'Ruleta', Gift], ['/admin/clientes', 'Clientes', Users], ['/admin/resenas', 'Reseñas', MessageSquareText], ['/admin/reclamos', 'Reclamaciones', BookOpen],
] as const;

export function AdminNav({ badges }: { badges: Record<string, number> }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto px-3 lg:flex-col">
      {L.map(([h, l, I]) => {
        const on = h === '/admin' ? path === h : path.startsWith(h);
        return (
          <Link key={h} href={h} className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${on ? 'bg-ivory text-espresso' : 'text-ivory/70 hover:bg-ivory/10 hover:text-ivory'}`}>
            <I size={17} />{l}{badges[h] ? <span className="ml-auto rounded-full bg-clay px-2 py-0.5 text-[10px] text-white">{badges[h]}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}

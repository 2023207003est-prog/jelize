import type { Metadata } from 'next';
import Link from 'next/link';
import { count, eq } from 'drizzle-orm';
import { ExternalLink } from 'lucide-react';
import { AdminNav } from '@/components/admin/AdminNav';
import { Logo } from '@/components/ui/Logo';
import { db } from '@/db';
import { orders } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { logout } from '@/server/actions/auth';

export const metadata: Metadata = { title: { default: 'Panel', template: '%s · Panel JELIZÉ' }, robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const [[pv]] = await Promise.all([db.select({ n: count() }).from(orders).where(eq(orders.paymentStatus, 'por_verificar'))]);
  return (
    <div className="min-h-screen bg-[#f6f2ec] lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="bg-espresso pb-4 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center justify-between px-6 py-6"><Link href="/admin"><Logo light /></Link></div>
        <AdminNav badges={{ '/admin/pedidos': pv?.n ?? 0 }} />
        <div className="mt-auto hidden px-6 pt-6 text-xs text-ivory/50 lg:block">
          <p className="font-semibold text-ivory/80">{user.name}</p><p>{user.email}</p>
          <div className="mt-3 flex gap-3"><Link href="/" className="flex items-center gap-1 hover:text-ivory">Ver tienda <ExternalLink size={12} /></Link><form action={logout}><button className="hover:text-ivory">Salir</button></form></div>
        </div>
      </aside>
      <main className="min-w-0 p-5 md:p-9">{children}</main>
    </div>
  );
}

import Image from 'next/image';
import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { Plus } from 'lucide-react';
import { ActiveToggle } from '@/components/admin/ActiveToggle';
import { StockCell } from '@/components/admin/StockCell';
import { db } from '@/db';
import { categories, products } from '@/db/schema';
import { soles } from '@/lib/money';
import { toggleProductActive } from '@/server/actions/admin';

export const metadata = { title: 'Productos' };

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams;
  const rows = await db.select({ p: products, cat: categories.name }).from(products).innerJoin(categories, eq(categories.id, products.categoryId)).orderBy(asc(categories.sortOrder), asc(products.id));
  const value = rows.reduce((s, r) => s + r.p.stock * r.p.priceCents, 0);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-5xl">Productos</h1><p className="mt-1 text-sm text-taupe">{rows.length} productos · {rows.reduce((s, r) => s + r.p.stock, 0)} unidades en stock · inventario valorizado en {soles(value)}</p></div>
        <Link href="/admin/productos/nuevo" className="btn-primary"><Plus size={17} /> Nuevo producto</Link>
      </div>
      {ok && <p className="mt-4 rounded-xl bg-success/10 px-4 py-3 text-sm font-semibold text-success">Producto guardado correctamente.</p>}
      <div className="card mt-6 overflow-x-auto p-2">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-taupe"><tr>{['Producto', 'Categoría', 'SKU', 'Precio', 'Stock', 'Activo', ''].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-sand">
            {rows.map(({ p, cat }) => (
              <tr key={p.id} className="hover:bg-cream/40">
                <td className="px-4 py-3"><div className="flex items-center gap-3"><Image src={p.image} alt="" width={40} height={50} className="h-12 w-10 rounded-lg object-cover" /><div><p className="font-semibold">{p.name}</p><p className="text-xs text-taupe">{p.size}{p.isBestseller ? ' · Best seller' : ''}{p.isNew ? ' · Nuevo' : ''}</p></div></div></td>
                <td className="px-4 py-3 text-cocoa">{cat}</td>
                <td className="px-4 py-3 font-mono text-xs text-taupe">{p.sku}</td>
                <td className="px-4 py-3 font-semibold">{soles(p.priceCents)}{p.compareAtCents && <s className="ml-1 text-xs font-normal text-taupe">{soles(p.compareAtCents)}</s>}</td>
                <td className="px-4 py-3"><StockCell id={p.id} stock={p.stock} /></td>
                <td className="px-4 py-3"><ActiveToggle active={p.active} onToggle={toggleProductActive.bind(null, p.id)} /></td>
                <td className="px-4 py-3 text-right"><Link href={`/admin/productos/${p.id}`} className="text-xs font-bold uppercase tracking-wider text-clay-dark hover:underline">Editar</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

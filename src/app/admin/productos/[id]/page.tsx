import Link from 'next/link';
import { notFound } from 'next/navigation';
import { asc, desc, eq } from 'drizzle-orm';
import { ArrowLeft } from 'lucide-react';
import { ProductForm } from '@/components/admin/ProductForm';
import { db } from '@/db';
import { categories, inventoryMovements, products } from '@/db/schema';
import { listProductImages } from '@/server/images';

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const [p] = Number.isInteger(id) ? await db.select().from(products).where(eq(products.id, id)) : [];
  if (!p) notFound();
  const [cats, moves] = await Promise.all([db.select().from(categories).orderBy(asc(categories.sortOrder)), db.select().from(inventoryMovements).where(eq(inventoryMovements.productId, id)).orderBy(desc(inventoryMovements.createdAt)).limit(8)]);
  return (
    <div>
      <Link href="/admin/productos" className="flex items-center gap-1 text-sm font-semibold text-taupe hover:text-espresso"><ArrowLeft size={15} /> Productos</Link>
      <h1 className="mb-6 mt-3 text-5xl">{p.name}</h1>
      <ProductForm product={p} categories={cats} images={listProductImages()} />
      <section className="card mt-6 max-w-3xl p-6"><h2 className="font-display text-2xl">Movimientos de inventario</h2>
        <ul className="mt-3 divide-y divide-sand text-sm">{moves.map((m) => <li key={m.id} className="flex justify-between py-2"><span className="capitalize">{m.reason}{m.orderId ? ` · pedido #${m.orderId}` : ''}</span><span className={m.delta > 0 ? 'font-bold text-success' : 'font-bold text-danger'}>{m.delta > 0 ? '+' : ''}{m.delta}</span><span className="text-taupe">{m.createdAt.toLocaleDateString('es-PE')}</span></li>)}</ul></section>
    </div>
  );
}

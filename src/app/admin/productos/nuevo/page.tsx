import Link from 'next/link';
import { asc } from 'drizzle-orm';
import { ArrowLeft } from 'lucide-react';
import { ProductForm } from '@/components/admin/ProductForm';
import { db } from '@/db';
import { categories } from '@/db/schema';
import { listProductImages } from '@/server/images';

export const metadata = { title: 'Nuevo producto' };
export default async function NewProduct() {
  const cats = await db.select().from(categories).orderBy(asc(categories.sortOrder));
  return <div><Link href="/admin/productos" className="flex items-center gap-1 text-sm font-semibold text-taupe hover:text-espresso"><ArrowLeft size={15} /> Productos</Link><h1 className="mb-6 mt-3 text-5xl">Nuevo producto</h1><ProductForm categories={cats} images={listProductImages()} /></div>;
}

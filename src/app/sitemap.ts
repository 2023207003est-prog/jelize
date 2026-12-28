import type { MetadataRoute } from 'next';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { categories, products } from '@/db/schema';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const [prods, cats] = await Promise.all([db.select({ slug: products.slug }).from(products).where(eq(products.active, true)), db.select({ slug: categories.slug }).from(categories)]);
  return [
    { url: base, changeFrequency: 'daily', priority: 1 },
    ...['/tienda', '/quiz', '/app', '/ayuda'].map((p) => ({ url: base + p, changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...cats.map((c) => ({ url: `${base}/tienda?categoria=${c.slug}`, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...prods.map((p) => ({ url: `${base}/producto/${p.slug}`, changeFrequency: 'weekly' as const, priority: 0.9 })),
  ];
}

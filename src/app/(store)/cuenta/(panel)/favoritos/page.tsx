import Link from 'next/link';
import { ProductCard } from '@/components/shop/ProductCard';
import { requireUser } from '@/lib/auth';
import { getMyFavorites } from '@/server/account';
import { withPromoBadges } from '@/server/catalog';

export const metadata = { title: 'Favoritos' };
export default async function MyFavorites() {
  const user = await requireUser('/cuenta/favoritos');
  const items = await getMyFavorites(user.id).then(withPromoBadges);
  return <div><h2 className="mb-6 font-display text-3xl">Favoritos</h2>{items.length ? <div className="grid grid-cols-2 gap-5 md:grid-cols-3">{items.map((p) => <ProductCard key={p.id} p={p} favorite />)}</div> : <p className="text-taupe">Toca el corazón de un producto para guardarlo aquí. <Link href="/tienda" className="underline">Ir a la tienda</Link></p>}</div>;
}

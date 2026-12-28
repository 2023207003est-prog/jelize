import { desc, eq } from 'drizzle-orm';
import { ActionButton } from '@/components/admin/ActionButton';
import { Stars } from '@/components/ui/Stars';
import { db } from '@/db';
import { products, reviews, users } from '@/db/schema';
import { moderateReview } from '@/server/actions/admin';

export const metadata = { title: 'Reseñas' };
export default async function AdminReviews() {
  const rows = await db.select({ r: reviews, author: users.name, product: products.name }).from(reviews).innerJoin(users, eq(users.id, reviews.userId)).innerJoin(products, eq(products.id, reviews.productId)).orderBy(desc(reviews.createdAt)).limit(60);
  return (
    <div>
      <h1 className="text-5xl">Reseñas</h1><p className="mt-1 text-sm text-taupe">Se publican al instante. Oculta las que no cumplan las normas de la comunidad.</p>
      <div className="mt-6 space-y-3">{rows.map(({ r, author, product }) => (
        <div key={r.id} className={`card flex flex-wrap items-start gap-4 p-5 ${r.status === 'rechazada' ? 'opacity-50' : ''}`}>
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2 text-sm"><Stars value={r.rating} /><b>{author}</b><span className="text-taupe">en {product}</span>{r.verified && <span className="text-xs font-semibold text-success">✓ Compra verificada</span>}</div>
            <p className="mt-2 font-semibold">{r.title}</p><p className="text-sm text-cocoa">{r.body}</p></div>
          {r.status === 'rechazada' ? <ActionButton action={moderateReview.bind(null, r.id, 'aprobada')} className="btn-outline py-2 text-xs">Publicar</ActionButton>
            : <ActionButton action={moderateReview.bind(null, r.id, 'rechazada')} className="btn-outline py-2 text-xs">Ocultar</ActionButton>}
        </div>))}</div>
    </div>
  );
}

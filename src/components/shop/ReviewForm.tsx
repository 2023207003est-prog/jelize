'use client';
import { useActionState, useState } from 'react';
import { Star } from 'lucide-react';
import { submitReview } from '@/server/actions/customer';

export function ReviewForm({ productId }: { productId: number }) {
  const [state, action, pending] = useActionState(submitReview, null);
  const [rating, setRating] = useState(5);
  if (state?.ok) return <p className="rounded-2xl bg-success/10 p-5 text-sm font-semibold text-success">{state.message}</p>;
  return (
    <form action={action} className="card space-y-4 p-6">
      <input type="hidden" name="productId" value={productId} /><input type="hidden" name="rating" value={rating} />
      <p className="font-display text-2xl">Escribe tu reseña</p>
      <div className="flex gap-1" role="radiogroup" aria-label="Calificación">
        {[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} onClick={() => setRating(n)} role="radio" aria-checked={rating === n} aria-label={`${n} estrellas`}><Star size={26} className={n <= rating ? 'fill-gold text-gold' : 'text-linen'} /></button>)}
      </div>
      <div><input name="title" placeholder="Título de tu reseña" className="input" maxLength={100} />{state?.errors?.title && <p className="mt-1 text-xs text-danger">{state.errors.title}</p>}</div>
      <div><textarea name="body" rows={4} placeholder="¿Cómo te fue con el producto? ¿Qué resultados notaste?" className="input" maxLength={1500} />{state?.errors?.body && <p className="mt-1 text-xs text-danger">{state.errors.body}</p>}</div>
      {state && !state.ok && !state.errors && <p className="text-sm text-danger">{state.message}</p>}
      <button disabled={pending} className="btn-primary">{pending ? 'Publicando...' : 'Publicar reseña'}</button>
    </form>
  );
}

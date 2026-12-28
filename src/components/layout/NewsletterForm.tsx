'use client';
import { useActionState } from 'react';
import { subscribeNewsletter } from '@/server/actions/misc';

export function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribeNewsletter, null);
  return (
    <form action={action} className="flex max-w-md gap-2">
      <input name="email" type="email" required placeholder="Tu correo" aria-label="Correo" className="w-full rounded-full border border-ivory/20 bg-transparent px-5 py-3 text-sm text-ivory placeholder:text-ivory/40 outline-none focus:border-clay" />
      <button disabled={pending} className="btn-clay shrink-0 px-5">{pending ? '...' : 'Suscribirme'}</button>
      {state && <p role="status" className={`sr-only`}>{state.message}</p>}
      {state && <p className={`absolute mt-14 text-xs ${state.ok ? 'text-sage' : 'text-clay'}`}>{state.message}</p>}
    </form>
  );
}

'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { reportPayment } from '@/server/actions/checkout';

export function PaymentReport({ code, token }: { code: string; token: string }) {
  const [ref, setRef] = useState(''); const [res, setRes] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition(); const router = useRouter();
  return (
    <form onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await reportPayment(code, token, ref); setRes(r); if (r.ok) router.refresh(); }); }} className="mt-5">
      <label className="label" htmlFor="ref">Número de operación</label>
      <div className="flex gap-2"><input id="ref" value={ref} onChange={(e) => setRef(e.target.value)} className="input" placeholder="Ej.: 08473621" maxLength={20} /><button disabled={pending} className="btn-primary shrink-0">{pending ? '...' : 'Enviar'}</button></div>
      {res && <p className={`mt-2 text-sm font-semibold ${res.ok ? 'text-success' : 'text-danger'}`}>{res.message}</p>}
    </form>
  );
}

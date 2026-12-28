'use client';
import { useState, useTransition } from 'react';
import { quickUpdateProduct } from '@/server/actions/admin';

export function StockCell({ id, stock }: { id: number; stock: number }) {
  const [v, setV] = useState(String(stock)); const [pending, start] = useTransition(); const [ok, setOk] = useState(false);
  const dirty = Number(v) !== stock;
  return (
    <form onSubmit={(e) => { e.preventDefault(); start(async () => { await quickUpdateProduct(id, { stock: Number(v) }); setOk(true); setTimeout(() => setOk(false), 1500); }); }} className="flex items-center gap-1.5">
      <input type="number" min={0} value={v} onChange={(e) => setV(e.target.value)} aria-label="Stock" className={`w-20 rounded-lg border px-2 py-1.5 text-sm font-semibold ${stock <= 10 ? 'border-danger/40 text-danger' : 'border-linen'}`} />
      {dirty && <button disabled={pending} className="rounded-lg bg-espresso px-2 py-1.5 text-xs font-bold text-ivory">{pending ? '…' : 'Guardar'}</button>}
      {ok && <span className="text-xs font-bold text-success">✓</span>}
    </form>
  );
}

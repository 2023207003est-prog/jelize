'use client';
import { useState, useTransition } from 'react';
import { updatePrize } from '@/server/actions/admin';

export function PrizeWeight({ id, weight }: { id: number; weight: number }) {
  const [v, setV] = useState(String(weight)); const [pending, start] = useTransition();
  return (
    <form onSubmit={(e) => { e.preventDefault(); start(() => updatePrize(id, { weight: Number(v) })); }} className="flex items-center gap-1.5">
      <input type="number" min={0} max={1000} value={v} onChange={(e) => setV(e.target.value)} aria-label="Peso" className="w-20 rounded-lg border border-linen px-2 py-1.5 text-sm font-semibold" />
      {Number(v) !== weight && <button disabled={pending} className="rounded-lg bg-espresso px-2 py-1.5 text-xs font-bold text-ivory">Guardar</button>}
    </form>
  );
}

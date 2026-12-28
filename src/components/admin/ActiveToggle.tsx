'use client';
import { useOptimistic, useTransition } from 'react';

export function ActiveToggle({ active, onToggle, label = 'Activo' }: { active: boolean; onToggle: (v: boolean) => Promise<unknown>; label?: string }) {
  const [v, setV] = useOptimistic(active); const [, start] = useTransition();
  return (
    <button role="switch" aria-checked={v} aria-label={label} onClick={() => start(async () => { setV(!v); await onToggle(!v); })}
      className={`relative h-6 w-11 rounded-full transition ${v ? 'bg-success' : 'bg-linen'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${v ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  );
}

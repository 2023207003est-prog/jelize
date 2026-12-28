'use client';
import { useTransition } from 'react';

/** Botón que ejecuta una acción del servidor mostrando estado de carga */
export function ActionButton({ action, children, className = '', confirm: ask }: { action: () => Promise<unknown>; children: React.ReactNode; className?: string; confirm?: string }) {
  const [pending, start] = useTransition();
  return <button disabled={pending} onClick={() => { if (ask && !window.confirm(ask)) return; start(async () => { await action(); }); }} className={`${className} ${pending ? 'opacity-60' : ''}`}>{children}</button>;
}

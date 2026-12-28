'use client';
import { useTransition } from 'react';
import { updateOrderStatus, verifyPayment } from '@/server/actions/admin';
import { ORDER_STATUS } from '@/lib/labels';

export function OrderControls({ id, status, paymentStatus }: { id: number; status: keyof typeof ORDER_STATUS; paymentStatus: string }) {
  const [pending, start] = useTransition();
  return (
    <div className="space-y-4">
      {paymentStatus === 'por_verificar' && (
        <div className="flex gap-2">
          <button disabled={pending} onClick={() => start(() => verifyPayment(id, true))} className="btn bg-success py-2.5 text-white hover:opacity-90">Aprobar pago</button>
          <button disabled={pending} onClick={() => start(() => verifyPayment(id, false))} className="btn-outline py-2.5">Rechazar</button>
        </div>
      )}
      <label className="label" htmlFor="st">Estado del pedido</label>
      <select id="st" disabled={pending} value={status} onChange={(e) => { const v = e.target.value as keyof typeof ORDER_STATUS; if (v === 'cancelado' && !confirm('¿Cancelar el pedido? El stock se devolverá al inventario.')) return; start(() => updateOrderStatus(id, v)); }} className="input">
        {Object.entries(ORDER_STATUS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
    </div>
  );
}

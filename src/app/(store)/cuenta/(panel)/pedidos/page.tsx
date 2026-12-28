import Link from 'next/link';
import { OrderRow } from '@/components/account/OrderRow';
import { requireUser } from '@/lib/auth';
import { getMyOrders } from '@/server/account';

export const metadata = { title: 'Mis pedidos' };
export default async function MyOrders() {
  const user = await requireUser('/cuenta/pedidos');
  const orders = await getMyOrders(user.id);
  return <div><h2 className="mb-6 font-display text-3xl">Mis pedidos</h2><div className="space-y-3">{orders.length ? orders.map((o) => <OrderRow key={o.id} o={o} />) : <p className="text-taupe">Aún no tienes pedidos. <Link href="/tienda" className="underline">Ir a la tienda</Link></p>}</div></div>;
}

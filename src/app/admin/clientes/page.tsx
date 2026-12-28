import { desc, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { users } from '@/db/schema';
import { soles } from '@/lib/money';

export const metadata = { title: 'Clientes' };
export default async function AdminCustomers() {
  const rows = await db.select({
    id: users.id, name: users.name, email: users.email, phone: users.phone, createdAt: users.createdAt,
    orders: sql<number>`(select count(*) from orders o where o.user_id = "users"."id" and o.status <> 'cancelado')`.mapWith(Number),
    spent: sql<number>`(select coalesce(sum(o.total_cents),0) from orders o where o.user_id = "users"."id" and o.status <> 'cancelado')`.mapWith(Number),
    spun: sql<boolean>`exists(select 1 from roulette_spins s where s.user_id = "users"."id")`,
  }).from(users).where(eq(users.role, 'customer')).orderBy(desc(sql`(select coalesce(sum(o.total_cents),0) from orders o where o.user_id = "users"."id" and o.status <> 'cancelado')`));
  return (
    <div>
      <h1 className="text-5xl">Clientes</h1><p className="mt-1 text-sm text-taupe">{rows.length} clientes registrados, ordenados por valor de compra</p>
      <div className="card mt-6 overflow-x-auto p-2"><table className="w-full text-sm"><thead className="text-left text-xs uppercase tracking-wider text-taupe"><tr>{['Cliente', 'Celular', 'Registro', 'Pedidos', 'Total comprado', 'Ruleta'].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-sand">{rows.map((u) => <tr key={u.id}><td className="px-4 py-3"><b>{u.name}</b><p className="text-xs text-taupe">{u.email}</p></td><td className="px-4 py-3">{u.phone ?? '—'}</td><td className="px-4 py-3 text-taupe">{u.createdAt.toLocaleDateString('es-PE')}</td><td className="px-4 py-3">{u.orders}</td><td className="px-4 py-3 font-semibold">{soles(u.spent)}</td><td className="px-4 py-3">{u.spun ? '✓ Giró' : '—'}</td></tr>)}</tbody></table></div>
    </div>
  );
}

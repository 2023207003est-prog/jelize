import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { complaints } from '@/db/schema';

export const metadata = { title: 'Libro de Reclamaciones' };
export default async function AdminComplaints() {
  const rows = await db.select().from(complaints).orderBy(desc(complaints.createdAt));
  return (
    <div>
      <h1 className="text-5xl">Libro de Reclamaciones</h1><p className="mt-1 text-sm text-taupe">Plazo legal de respuesta: 15 días hábiles (Ley 29571).</p>
      <div className="mt-6 space-y-3">{rows.length ? rows.map((c) => <div key={c.id} className="card p-5 text-sm"><div className="flex flex-wrap gap-3"><b className="font-mono">{c.code}</b><span className="badge bg-cream capitalize text-cocoa">{c.kind}</span><span>{c.name} · DNI {c.dni} · {c.email}</span><span className="ml-auto text-taupe">{c.createdAt.toLocaleDateString('es-PE')}</span></div><p className="mt-3">{c.detail}</p><p className="mt-2 text-taupe">Pedido del consumidor: {c.request}</p></div>)
        : <p className="card p-8 text-center text-taupe">No hay reclamos registrados.</p>}</div>
    </div>
  );
}

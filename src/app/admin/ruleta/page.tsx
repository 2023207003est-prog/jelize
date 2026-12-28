import { asc, count } from 'drizzle-orm';
import { ActiveToggle } from '@/components/admin/ActiveToggle';
import { PrizeWeight } from '@/components/admin/PrizeWeight';
import { Wheel } from '@/components/shop/Wheel';
import { db } from '@/db';
import { roulettePrizes, rouletteSpins } from '@/db/schema';
import { soles } from '@/lib/money';
import { updatePrize } from '@/server/actions/admin';

export const metadata = { title: 'Ruleta' };
export default async function AdminRoulette() {
  const [prizes, stats] = await Promise.all([db.select().from(roulettePrizes).orderBy(asc(roulettePrizes.sortOrder)), db.select({ prizeId: rouletteSpins.prizeId, n: count() }).from(rouletteSpins).groupBy(rouletteSpins.prizeId)]);
  const total = prizes.filter((p) => p.active).reduce((s, p) => s + p.weight, 0);
  const spins = stats.reduce((s, x) => s + x.n, 0);
  const toggle = async (id: number, active: boolean) => { 'use server'; await updatePrize(id, { active }); };
  return (
    <div>
      <h1 className="text-5xl">Ruleta de la app</h1>
      <p className="mt-1 text-sm text-taupe">Un giro por cliente registrado, solo desde la app instalada. El premio se decide en el servidor según el peso de cada opción. {spins} giros realizados.</p>
      <div className="mt-8 grid gap-8 xl:grid-cols-[1fr_380px]">
        <div className="card overflow-x-auto p-2"><table className="w-full text-sm"><thead className="text-left text-xs uppercase tracking-wider text-taupe"><tr>{['Premio', 'Condición', 'Peso', 'Probabilidad', 'Ganados', 'Activo'].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-sand">{prizes.map((p) => (
            <tr key={p.id}><td className="px-4 py-3"><span className="mr-2 inline-block h-3 w-3 rounded-full align-middle" style={{ background: p.color }} /><b>{p.label}</b></td>
              <td className="px-4 py-3 text-taupe">{p.minSubtotalCents ? `Compra desde ${soles(p.minSubtotalCents)}` : 'Sin mínimo'}</td>
              <td className="px-4 py-3"><PrizeWeight id={p.id} weight={p.weight} /></td>
              <td className="px-4 py-3 font-semibold">{p.active && total ? `${((p.weight / total) * 100).toFixed(1)} %` : '—'}</td>
              <td className="px-4 py-3">{stats.find((s) => s.prizeId === p.id)?.n ?? 0}</td>
              <td className="px-4 py-3"><ActiveToggle active={p.active} onToggle={toggle.bind(null, p.id)} /></td></tr>
          ))}</tbody></table></div>
        <div className="card p-6"><Wheel prizes={prizes.filter((p) => p.active)} size={320} /></div>
      </div>
    </div>
  );
}

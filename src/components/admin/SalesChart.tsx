'use client';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export function SalesChart({ data }: { data: { day: string; revenue: number; orders: number }[] }) {
  const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' });
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 10, right: 6, left: -12, bottom: 0 }}>
        <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#C08A72" stopOpacity={0.35} /><stop offset="100%" stopColor="#C08A72" stopOpacity={0} /></linearGradient></defs>
        <CartesianGrid vertical={false} stroke="#E7DCCF" strokeDasharray="3 3" />
        <XAxis dataKey="day" tickFormatter={fmt} tick={{ fontSize: 11, fill: '#8A786C' }} axisLine={false} tickLine={false} minTickGap={28} />
        <YAxis tick={{ fontSize: 11, fill: '#8A786C' }} axisLine={false} tickLine={false} tickFormatter={(v) => `S/ ${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`} />
        <Tooltip formatter={(v) => [`S/ ${Number(v).toFixed(2)}`, 'Ventas']} labelFormatter={(l) => fmt(String(l))} contentStyle={{ borderRadius: 14, border: '1px solid #E7DCCF', fontSize: 13 }} />
        <Area type="monotone" dataKey="revenue" stroke="#A46F58" strokeWidth={2.2} fill="url(#g)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

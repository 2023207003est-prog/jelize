const MSGS = ['Envío gratis en compras desde S/ 149', '3x2 en todos los sérums', 'Descarga la app y gira la ruleta: hasta 30 % OFF', 'Paga con Yape, Plin o tarjeta', 'Envíos a todo el Perú'];

export function AnnouncementBar() {
  const all = [...MSGS, ...MSGS];
  return (
    <div className="overflow-hidden bg-espresso py-2.5 text-ivory">
      <div className="flex w-max animate-marquee gap-12 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.22em]">
        {all.map((m, i) => <span key={i} className="flex items-center gap-12">{m}<span className="text-clay">✦</span></span>)}
      </div>
    </div>
  );
}

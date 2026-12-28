'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { cartCount, useCart } from '@/store/cart';

const NAV = [
  { href: '/tienda', label: 'Tienda' },
  { href: '/tienda?categoria=serums', label: 'Sérums' },
  { href: '/tienda?categoria=kits', label: 'Kits' },
  { href: '/quiz', label: 'Quiz de piel' },
  { href: '/app', label: 'App y ruleta', highlight: true },
];

export function Header({ userName, isAdmin }: { userName: string | null; isAdmin: boolean }) {
  const { items, setOpen } = useCart();
  const [mounted, setMounted] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();
  const router = useRouter();
  useEffect(() => { setMounted(true); const f = () => setScrolled(window.scrollY > 8); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, []);
  useEffect(() => { setMenu(false); setSearch(false); }, [path]);
  const count = mounted ? cartCount(items) : 0;

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-ivory/90 shadow-[0_1px_0_rgba(43,33,28,0.08)] backdrop-blur-xl' : 'bg-ivory'}`}>
      <div className="container-x flex h-[72px] items-center gap-6">
        <button className="-ml-2 p-2 lg:hidden" onClick={() => setMenu(true)} aria-label="Abrir menú"><Menu size={22} /></button>
        <Link href="/" className="shrink-0" aria-label="Inicio JELIZÉ"><Logo /></Link>
        <nav className="ml-6 hidden items-center gap-7 lg:flex" aria-label="Principal">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`link-underline text-[13px] font-semibold tracking-wide ${n.highlight ? 'text-clay-dark' : 'text-cocoa hover:text-espresso'}`}>
              {n.label}{n.highlight && <span className="ml-1.5 rounded-full bg-clay px-1.5 py-0.5 text-[9px] font-bold text-white">NUEVO</span>}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <button onClick={() => setSearch((v) => !v)} className="rounded-full p-2.5 hover:bg-cream" aria-label="Buscar"><Search size={19} /></button>
          {isAdmin && <Link href="/admin" className="mr-1 hidden rounded-full bg-espresso px-3 py-1.5 text-xs font-bold text-ivory sm:inline-flex">Panel admin</Link>}
          <Link href={userName ? '/cuenta' : '/cuenta/ingresar'} className="hidden items-center gap-2 rounded-full p-2.5 hover:bg-cream sm:flex" aria-label="Mi cuenta">
            <User size={19} />{userName && <span className="hidden text-[13px] font-semibold xl:inline">Hola, {userName.split(' ')[0]}</span>}
          </Link>
          <Link href="/cuenta/favoritos" className="hidden rounded-full p-2.5 hover:bg-cream sm:flex" aria-label="Favoritos"><Heart size={19} /></Link>
          <button onClick={() => setOpen(true)} className="relative rounded-full p-2.5 hover:bg-cream" aria-label={`Carrito, ${count} productos`}>
            <ShoppingBag size={19} />
            {count > 0 && <span className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-clay px-1 text-[10px] font-bold text-white">{count}</span>}
          </button>
        </div>
      </div>
      {search && (
        <form onSubmit={(e) => { e.preventDefault(); const q = new FormData(e.currentTarget).get('q'); router.push(`/tienda?q=${encodeURIComponent(String(q))}`); }} className="container-x pb-4">
          <div className="relative"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-taupe" size={18} />
            <input autoFocus name="q" placeholder="Busca productos o ingredientes: vitamina C, retinol, niacinamida..." className="input rounded-full py-3.5 pl-12" /></div>
        </form>
      )}
      {/* Menú móvil */}
      <div className={`fixed inset-0 z-[60] lg:hidden ${menu ? '' : 'pointer-events-none'}`}>
        <div onClick={() => setMenu(false)} className={`absolute inset-0 bg-espresso/40 transition-opacity ${menu ? 'opacity-100' : 'opacity-0'}`} />
        <div className={`absolute left-0 top-0 h-full w-[84%] max-w-sm bg-ivory p-6 transition-transform duration-500 ${menu ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="mb-8 flex items-center justify-between"><Logo /><button onClick={() => setMenu(false)} aria-label="Cerrar menú"><X /></button></div>
          <nav className="flex flex-col">
            {[...NAV, { href: userName ? '/cuenta' : '/cuenta/ingresar', label: userName ? 'Mi cuenta' : 'Ingresar o registrarme' }, { href: '/cuenta/favoritos', label: 'Favoritos' }, ...(isAdmin ? [{ href: '/admin', label: 'Panel admin' }] : [])].map((n) => (
              <Link key={n.href + n.label} href={n.href} className="border-b border-sand py-4 font-display text-2xl">{n.label}</Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}

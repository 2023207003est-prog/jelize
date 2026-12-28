import Link from 'next/link';
export default function NotFound() {
  return <div className="grid min-h-[70vh] place-items-center bg-ivory p-8 text-center"><div><p className="eyebrow">Error 404</p><h1 className="mt-3 text-6xl">Esta página se evaporó</h1><p className="mt-3 text-cocoa">Como un buen sérum: se absorbió por completo.</p><Link href="/" className="btn-primary mt-8">Volver al inicio</Link></div></div>;
}

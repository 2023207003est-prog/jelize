'use client';
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <div className="grid min-h-[60vh] place-items-center p-8 text-center"><div><h1 className="text-5xl">Algo salió mal</h1><p className="mt-3 text-cocoa">Ya estamos revisándolo. Inténtalo de nuevo.</p><button onClick={reset} className="btn-primary mt-6">Reintentar</button></div></div>;
}

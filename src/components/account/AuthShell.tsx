import Image from 'next/image';

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="container-x grid items-center gap-12 py-12 lg:grid-cols-2">
      <div className="relative hidden aspect-[4/5] overflow-hidden rounded-[40px] lg:block">
        <Image src="/images/lifestyle/rosa-sonrisa.jpg" alt="" fill sizes="50vw" className="object-cover" priority />
        <div className="absolute inset-x-6 bottom-6 rounded-3xl bg-white/90 p-6 backdrop-blur"><p className="font-display text-2xl">Beneficios de tu cuenta</p>
          <ul className="mt-3 grid gap-1.5 text-sm text-cocoa"><li>✦ 1 giro en la ruleta de la app: hasta 30 % OFF</li><li>✦ Seguimiento de tus pedidos</li><li>✦ Tu perfil de piel y lista de favoritos</li><li>✦ Reseñas con compra verificada</li></ul></div>
      </div>
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-5xl">{title}</h1>
        <p className="mb-8 mt-3 text-cocoa">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}

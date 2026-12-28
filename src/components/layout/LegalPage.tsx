export function LegalPage({ title, updated, children }: { title: string; updated?: string; children: React.ReactNode }) {
  return (
    <div className="container-x max-w-3xl py-14">
      <h1 className="text-5xl">{title}</h1>
      {updated && <p className="mt-2 text-sm text-taupe">Última actualización: {updated}</p>}
      <div className="mt-10 space-y-6 leading-relaxed text-cocoa [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:text-espresso [&_li]:ml-5 [&_li]:list-disc">{children}</div>
    </div>
  );
}

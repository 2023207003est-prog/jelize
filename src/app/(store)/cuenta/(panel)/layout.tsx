import { AccountNav } from '@/components/account/AccountNav';
import { requireUser } from '@/lib/auth';
import { logout } from '@/server/actions/auth';

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="container-x py-12">
      <p className="eyebrow">Mi cuenta</p>
      <h1 className="mt-2 text-5xl">Hola, {user.name.split(' ')[0]}</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[230px_1fr]">
        <aside className="space-y-1">
          <AccountNav />
          <form action={logout}><button className="mt-4 w-full rounded-xl px-4 py-2.5 text-left text-sm font-semibold text-taupe hover:bg-cream hover:text-danger">Cerrar sesión</button></form>
        </aside>
        <section>{children}</section>
      </div>
    </div>
  );
}

import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { getCurrentUser } from '@/lib/auth';

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-espresso focus:px-4 focus:py-2 focus:text-ivory">Saltar al contenido</a>
      <AnnouncementBar />
      <Header userName={user?.name ?? null} isAdmin={user?.role === 'admin'} />
      <main id="contenido">{children}</main>
      <Footer />
      <CartDrawer />
    </>
  );
}

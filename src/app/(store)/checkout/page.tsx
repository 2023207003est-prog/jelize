import type { Metadata } from 'next';
import { CheckoutForm } from '@/components/cart/CheckoutForm';
import { getCurrentUser } from '@/lib/auth';
import { DEPARTMENTS, LIMA_DISTRICTS } from '@/lib/shipping';

export const metadata: Metadata = { title: 'Finalizar compra', robots: { index: false } };

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  return (
    <div className="container-x py-10">
      <h1 className="text-5xl">Finalizar compra</h1>
      <p className="mt-2 text-cocoa">Pago 100 % seguro · Envíos a todo el Perú</p>
      <CheckoutForm departments={[...DEPARTMENTS]} limaDistricts={LIMA_DISTRICTS} user={user ? { name: user.name, email: user.email, phone: user.phone ?? '' } : null} />
    </div>
  );
}

import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthForm } from '@/components/account/AuthForm';
import { AuthShell } from '@/components/account/AuthShell';
import { getCurrentUser } from '@/lib/auth';

export const metadata: Metadata = { title: 'Ingresar', robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getCurrentUser()) redirect(next ?? '/cuenta');
  return <AuthShell title="Hola de nuevo" subtitle="Ingresa para ver tus pedidos, cupones y tu rutina."><AuthForm mode="login" next={next} /></AuthShell>;
}

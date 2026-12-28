import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthForm } from '@/components/account/AuthForm';
import { AuthShell } from '@/components/account/AuthShell';
import { getCurrentUser } from '@/lib/auth';

export const metadata: Metadata = { title: 'Crear cuenta', robots: { index: false } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getCurrentUser()) redirect(next ?? '/cuenta');
  return <AuthShell title="Crea tu cuenta" subtitle="Únete en 30 segundos y gana un giro en la ruleta de la app."><AuthForm mode="register" next={next} /></AuthShell>;
}

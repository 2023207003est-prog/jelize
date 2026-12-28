import type { Metadata } from 'next';
import { Quiz } from '@/components/shop/Quiz';
import { getCurrentUser } from '@/lib/auth';
import { getQuizCatalog } from '@/server/catalog';

export const metadata: Metadata = { title: 'Quiz de piel: descubre tu rutina ideal', description: 'Responde 4 preguntas y recibe una rutina de skincare personalizada de mañana y de noche.' };

export default async function QuizPage() {
  const [catalog, user] = await Promise.all([getQuizCatalog(), getCurrentUser()]);
  return <Quiz catalog={catalog} loggedIn={!!user} />;
}

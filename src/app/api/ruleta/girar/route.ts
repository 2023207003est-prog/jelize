import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { AlreadySpun, spinForUser } from '@/server/roulette';

const body = z.object({ standalone: z.boolean(), platform: z.enum(['android', 'ios', 'desktop']).default('desktop') });

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Inicia sesión para girar la ruleta' }, { status: 401 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Solicitud no válida' }, { status: 400 });
  if (process.env.NEXT_PUBLIC_RULETA_SOLO_APP !== 'false' && !parsed.data.standalone) {
    return NextResponse.json({ error: 'La ruleta solo se puede girar desde la app instalada' }, { status: 403 });
  }
  try {
    return NextResponse.json(await spinForUser(user.id, parsed.data.standalone ? parsed.data.platform : 'web'));
  } catch (e) {
    if (e instanceof AlreadySpun || (e as { code?: string }).code === '23505') return NextResponse.json({ error: 'Ya usaste tu giro. ¡Revisa tus cupones!' }, { status: 409 });
    console.error(e);
    return NextResponse.json({ error: 'No pudimos girar la ruleta. Inténtalo de nuevo.' }, { status: 500 });
  }
}

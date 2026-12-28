import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { quoteCart } from '@/server/pricing';

const body = z.object({
  i: z.array(z.tuple([z.number().int().positive(), z.number().int().min(1).max(10)])).max(30),
  couponCode: z.string().max(30).optional(), department: z.string().max(40).optional(), district: z.string().max(80).optional(), email: z.string().max(160).optional(),
});

export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Solicitud no válida' }, { status: 400 });
  const user = await getCurrentUser();
  const { i, ...rest } = parsed.data;
  const quote = await quoteCart({ items: i.map(([productId, quantity]) => ({ productId, quantity })), ...rest, userId: user?.id });
  return NextResponse.json(quote);
}

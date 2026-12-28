import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { coupons, roulettePrizes, rouletteSpins } from '@/db/schema';
import { couponCode, pickWeighted } from '@/lib/roulette';

export const getActivePrizes = () => db.select().from(roulettePrizes).where(eq(roulettePrizes.active, true)).orderBy(asc(roulettePrizes.sortOrder));

export class AlreadySpun extends Error {}

/**
 * Giro de la ruleta: el premio se decide en el servidor (no en el navegador) con azar criptográfico.
 * La restricción UNIQUE(user_id) de roulette_spins garantiza un solo giro por cliente,
 * incluso si se envían dos peticiones al mismo tiempo.
 */
export async function spinForUser(userId: string, platform: string) {
  const prizes = await getActivePrizes();
  return db.transaction(async (tx) => {
    const [existing] = await tx.select().from(rouletteSpins).where(eq(rouletteSpins.userId, userId)).for('update').limit(1);
    if (existing) throw new AlreadySpun();
    const prize = pickWeighted(prizes);
    const [coupon] = await tx.insert(coupons).values({
      code: couponCode(), description: `Ruleta de la app: ${prize.label}`, type: prize.couponType, value: prize.value, minSubtotalCents: prize.minSubtotalCents,
      maxUses: 1, perUserLimit: 1, userId, source: 'ruleta', expiresAt: new Date(Date.now() + 15 * 86400000),
    }).returning();
    await tx.insert(rouletteSpins).values({ userId, prizeId: prize.id, couponId: coupon!.id, platform });
    return { prizeIndex: prizes.findIndex((p) => p.id === prize.id), prize: { id: prize.id, label: prize.label }, coupon: { code: coupon!.code, description: coupon!.description, expiresAt: coupon!.expiresAt } };
  });
}

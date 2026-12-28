import 'server-only';
import { and, desc, eq, gt, isNull, or } from 'drizzle-orm';
import { db } from '@/db';
import { coupons, favorites, orders, rouletteSpins, skinProfiles } from '@/db/schema';
import { productCardFields } from './catalog';
import { products } from '@/db/schema';

export const getMyOrders = (userId: string, limit = 50) => db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt)).limit(limit);
export const getMyFavorites = (userId: string) => db.select(productCardFields).from(favorites).innerJoin(products, eq(products.id, favorites.productId)).where(eq(favorites.userId, userId)).orderBy(desc(favorites.createdAt));
export const getMyCoupons = (userId: string) => db.select().from(coupons).where(and(eq(coupons.userId, userId), eq(coupons.active, true), or(isNull(coupons.expiresAt), gt(coupons.expiresAt, new Date())))).orderBy(desc(coupons.createdAt));
export async function getMySpin(userId: string) { const [s] = await db.select().from(rouletteSpins).where(eq(rouletteSpins.userId, userId)).limit(1); return s ?? null; }
export async function getMySkinProfile(userId: string) { const [s] = await db.select().from(skinProfiles).where(eq(skinProfiles.userId, userId)).limit(1); return s ?? null; }

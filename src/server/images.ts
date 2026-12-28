import 'server-only';
import { readdirSync } from 'node:fs';
import path from 'node:path';
export function listProductImages() {
  const dir = path.join(process.cwd(), 'public/images/products');
  return readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort().map((f) => `/images/products/${f}`);
}

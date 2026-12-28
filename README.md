# JELIZÉ — E-commerce de skincare premium para Perú

Tienda online completa, lista para producción: catálogo, quiz de tipo de piel, carrito con promociones automáticas, checkout con Yape / Plin / tarjeta / transferencia, cuentas de cliente, reseñas verificadas, app instalable (PWA) con **ruleta de descuentos**, Libro de Reclamaciones y un panel de administración con métricas en tiempo real.

![Inicio](docs/capturas/inicio.png)

---

## Funcionalidades

**Tienda**
- Inicio editorial con best sellers, rutinas, testimonios y newsletter.
- Catálogo con búsqueda y filtros por categoría, tipo de piel, preocupación, precio y ofertas; orden por relevancia, precio, valoración o novedad.
- Ficha de producto con galería, ingredientes clave, modo de uso, reseñas con estrellas, productos relacionados y datos estructurados (JSON-LD) para Google.
- **Quiz de piel**: 5 preguntas que arman una rutina AM/PM con productos reales del catálogo y la agregan al carrito en un clic.
- Carrito lateral persistente con cotización en vivo desde el servidor.

**Promociones y pagos**
- Motor de precios en el servidor: promociones por línea (3x2, % por categoría), cupones (% / monto fijo / envío gratis, con compra mínima, usos máximos y vencimiento) y envío gratis desde un monto.
- Envíos por zona: Lima Z1 S/ 10, Z2 S/ 14, Z3 S/ 18, provincias S/ 20.
- Checkout con Yape y Plin (QR), tarjeta o transferencia. El cliente reporta su número de operación y el admin lo verifica.
- Transacción atómica: bloqueo de filas (`SELECT … FOR UPDATE`), recálculo del precio en el servidor, control de stock y registro de movimientos de inventario.

**App móvil + ruleta**
- PWA instalable (Android e iOS) con service worker y página offline.
- Ruleta de bienvenida: **un giro por cliente**, el premio lo decide el servidor (`crypto.randomInt` ponderado), el cupón es personal, de un solo uso y vale 15 días.
- Con `NEXT_PUBLIC_RULETA_SOLO_APP=true` solo se puede girar desde la app instalada.

**Cuentas**
- Registro e inicio de sesión con sesiones en base de datos (cookie httpOnly, token hasheado con SHA-256, contraseñas con bcrypt, límite de intentos).
- Mis pedidos con seguimiento, favoritos, cupones ganados y perfil de piel.
- Reseñas solo de compradores verificados.

**Panel de administración** (`/admin`)
- Dashboard: ventas de 30 días, ticket promedio, pedidos por estado, mix de pagos, top productos y alertas de stock bajo.
- Pedidos: filtros por estado, búsqueda, cambio de estado (al cancelar se repone el stock), verificación de pagos y exportación a CSV.
- Productos: crear y editar, stock editable en línea, activar o desactivar e historial de inventario.
- Cupones, promociones, **ruleta** (pesos y probabilidades editables), clientes con valor de compra, moderación de reseñas y Libro de Reclamaciones.

**Cumplimiento y SEO**
- Libro de Reclamaciones virtual (Ley 29571), política de privacidad (Ley 29733) y términos.
- Metadata, Open Graph, sitemap.xml, robots.txt y cabeceras de seguridad (X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy).

---

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 15 (App Router, Server Components, Server Actions) |
| Lenguaje | TypeScript 5 en modo estricto |
| Estilos | Tailwind CSS v4 con tokens de marca propios |
| Base de datos | PostgreSQL 16 |
| ORM y migraciones | Drizzle ORM + drizzle-kit |
| Validación | Zod |
| Estado del carrito | Zustand (persistido) |
| Gráficos | Recharts |
| Pruebas | Vitest (lógica de negocio) + Playwright (flujo completo) |
| CI | GitHub Actions |

---

## Puesta en marcha

Requisitos: Node.js 20.9 o superior y Docker (o un PostgreSQL propio).

```bash
# 1. Dependencias
npm install

# 2. Base de datos
docker compose up -d
cp .env.example .env

# 3. Tablas y datos de demostración
npm run db:setup

# 4. Servidor de desarrollo
npm run dev
```

Abre http://localhost:3000.

### Cuentas de demostración

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@jelize.pe | Jelize2026! |
| Cliente | cliente@jelize.pe | Cliente2026! |

Cupones de prueba: `BIENVENIDA10`, `JELIZE20`, `ENVIOGRATIS`, `GLOW30`.

### Variables de entorno

| Variable | Descripción |
|---|---|
| `DATABASE_URL` | Cadena de conexión a PostgreSQL |
| `NEXT_PUBLIC_SITE_URL` | URL pública (para SEO y enlaces) |
| `NEXT_PUBLIC_RULETA_SOLO_APP` | `true`: la ruleta solo funciona en la app instalada |
| `NEXT_PUBLIC_YAPE_NUMERO` | Número de Yape / Plin que se muestra al pagar |
| `NEXT_PUBLIC_YAPE_TITULAR` | Titular de la cuenta |

---

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Build y servidor de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Verificación de tipos |
| `npm test` | Pruebas unitarias (precios, envíos, ruleta, quiz) |
| `npm run db:generate` | Genera una migración a partir del esquema |
| `npm run db:migrate` | Aplica las migraciones |
| `npm run db:seed` | Carga datos de demostración (borra los actuales) |
| `npm run db:studio` | Explorador visual de la base de datos |

---

## Despliegue (Vercel + Neon)

1. Crea una base de datos en [Neon](https://neon.tech) y copia su `DATABASE_URL`.
2. Ejecuta localmente `DATABASE_URL=… npm run db:setup` (o solo `db:migrate` para empezar sin datos de demostración).
3. Importa el repositorio en [Vercel](https://vercel.com), agrega las variables de entorno y despliega.
4. Cambia la contraseña del administrador antes de abrir la tienda al público.

Funciona igual en Railway, Render o un VPS con `npm run build && npm start`.

---

## Arquitectura

```
src/
├── app/
│   ├── (store)/          Tienda pública: inicio, tienda, producto, checkout, quiz, app, cuenta, legales
│   ├── admin/            Panel de administración (protegido por rol)
│   ├── api/              Endpoints: cotización del carrito, giro de la ruleta
│   ├── manifest.ts       Manifest de la PWA
│   └── sitemap.ts …      SEO
├── components/           UI por dominio: layout, shop, cart, account, admin, ui
├── db/
│   ├── schema.ts         17 tablas con relaciones, índices y restricciones
│   ├── data/catalog.ts   Catálogo inicial (9 categorías, 28 productos)
│   └── seed.ts           Datos de demostración realistas
├── lib/                  Lógica pura y probada: precios, envíos, quiz, ruleta, validaciones, auth
├── server/               Consultas y Server Actions (solo servidor)
├── store/                Carrito (Zustand)
└── middleware.ts         Protección de /admin y /cuenta
drizzle/                  Migraciones SQL versionadas
public/                   Imágenes, íconos de la app y service worker
```

**Decisiones clave**
- El dinero se guarda en céntimos (enteros) para evitar errores de redondeo.
- El precio final siempre se recalcula en el servidor; el navegador solo muestra.
- Toda entrada pasa por Zod antes de tocar la base de datos.
- Las acciones de admin verifican el rol en el servidor, no solo en el middleware.

---

## Capturas

| | |
|---|---|
| ![Tienda](docs/capturas/tienda.png) | ![Producto](docs/capturas/producto.png) |
| ![Checkout](docs/capturas/checkout.png) | ![Ruleta](docs/capturas/ruleta.png) |
| ![Dashboard](docs/capturas/admin-dashboard.png) | ![Admin ruleta](docs/capturas/admin-ruleta.png) |

---

Fotografías de producto y estilo de vida: [Unsplash](https://unsplash.com) (licencia Unsplash). Reemplázalas por fotos propias de la marca antes del lanzamiento comercial.

© 2026 JELIZÉ S.A.C.

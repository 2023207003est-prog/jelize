import type { Metadata, Viewport } from 'next';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource-variable/manrope';
import './globals.css';
import { PwaRegister } from '@/components/layout/PwaRegister';

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: 'JELIZÉ — Skincare de grado clínico en Perú', template: '%s · JELIZÉ' },
  description: 'Sérums, cremas y protectores solares con activos de grado clínico. Envíos a todo el Perú, paga con Yape, Plin o tarjeta. Haz el quiz y descubre tu rutina ideal.',
  keywords: ['skincare Perú', 'sérum vitamina C', 'niacinamida', 'retinol', 'protector solar', 'cuidado de la piel', 'Lima'],
  applicationName: 'JELIZÉ',
  appleWebApp: { capable: true, title: 'JELIZÉ', statusBarStyle: 'default' },
  openGraph: { type: 'website', locale: 'es_PE', siteName: 'JELIZÉ', images: ['/images/lifestyle/hero.jpg'] },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
};

export const viewport: Viewport = { themeColor: '#FAF6F1', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-PE">
      <body>
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}

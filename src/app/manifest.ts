import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'JELIZÉ Skincare',
    short_name: 'JELIZÉ',
    description: 'Tu rutina de skincare, ofertas exclusivas y la ruleta de descuentos.',
    start_url: '/app?source=pwa',
    scope: '/',
    display: 'standalone',
    background_color: '#FAF6F1',
    theme_color: '#2B211C',
    lang: 'es-PE',
    categories: ['shopping', 'beauty', 'lifestyle'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Girar la ruleta', url: '/app?source=pwa#ruleta' },
      { name: 'Mis pedidos', url: '/cuenta/pedidos' },
    ],
  };
}

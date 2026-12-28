'use client';
import { useEffect } from 'react';

/** Registra el service worker que hace instalable la tienda como app (PWA) */
export function PwaRegister() {
  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);
  return null;
}

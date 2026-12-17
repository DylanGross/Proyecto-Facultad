'use client';
import { useEffect } from 'react';

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(console.error);

      // Cuando el navegador activa una versión nueva del service worker
      // (por ejemplo, después de un deploy), recargamos una sola vez para
      // sincronizar los chunks de JS y evitar quedar con una mezcla de
      // código viejo y nuevo.
      let recargado = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (recargado) return;
        recargado = true;
        window.location.reload();
      });
    }
  }, []);

  return null;
}

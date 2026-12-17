import type { ReactNode } from "react";

import './globals.css';

import { QueryProvider } from '@/providers/QueryProvider';
import ServiceWorkerRegister from '@/components/layout/ServiceWorkerRegister';
import { Toaster } from 'react-hot-toast';


export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" style={{ colorScheme: 'light' }}>
      <head>
        <meta name="color-scheme" content="light only" />
        <meta name="theme-color" content="#000000" />
        <meta name="supported-color-schemes" content="light" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/archivos/logo.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black" />
        <meta name="apple-mobile-web-app-title" content="VadaCorp" />
      </head>
      <body style={{ colorScheme: 'light' }}>
        <QueryProvider>
          {children}
          <Toaster
            position="top-right"
            reverseOrder={false} />
        </QueryProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}

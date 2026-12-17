'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useState } from 'react';

interface QueryProviderProps {
  children: ReactNode;
}

export function QueryProvider({ children }: QueryProviderProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Tiempo en ms que los datos se consideran frescos
            staleTime: 5 * 60 * 1000, // 5 minutos
            // Tiempo en ms que los datos permanecen en caché después de quedar obsoletos
            // Número de reintentos automáticos en caso de error
            retry: 1,
            // No refetchar en window focus por defecto
            refetchOnWindowFocus: false,
          },
          mutations: {
            // Número de reintentos para mutaciones
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import useAuth from '@/hooks/auth/useAuth';
import { useVendedor } from '@/hooks/vendedor/useVendedor';
import toast from 'react-hot-toast';
import { API_URL } from '@/config/api';
import { mapSuggestionToSugerencia, type SuggestionBack } from '@/utils/apiMappers';

// Variable global para controlar que solo se muestre una notificación
let globalToastMostrado = false;
let globalResetTimeout: NodeJS.Timeout | null = null;

export const useSugerenciasNotificacion = () => {
  const { user } = useAuth();
  const { vendedores: rawVendedores } = useVendedor();
  const pathname = usePathname();
  
  // Validar que rawVendedores sea un array antes de usar .find
  const vendedorActual = Array.isArray(rawVendedores) 
    ? rawVendedores.find((v) => v.usuarioId === user?.id)
    : undefined;
  
  const sugerenciasAnteriores = useRef<number>(0);

  // useQuery para obtener las sugerencias con caché
  const {
    data: sugerencias = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['sugerencias-vendedor', vendedorActual?.id],
    queryFn: async () => {
      if (!vendedorActual?.id) {
        console.log('❌ No hay vendedor actual');
        return [];
      }

      const url = `${API_URL}/suggestions/seller/${vendedorActual.id}`;
      console.log('📡 Llamando a URL:', url);
      
      const response = await fetch(url, {
        method: 'GET',
        credentials: 'include'
      });
      
      if (!response.ok) {
        console.log('❌ Error en response:', response.status);
        return [];
      }
      
      const data = await response.json();
      console.log('📨 Sugerencias recibidas:', data);
      // Manejar respuesta con { suggestions, total } o array directo y convertir de inglés a español
      const sugerencias = Array.isArray(data) ? data : (data.suggestions ?? []);
      return sugerencias.map((s: SuggestionBack) => mapSuggestionToSugerencia(s));
    },
    enabled: !!vendedorActual?.id, // Solo ejecutar si hay vendedorId
    staleTime: 1000 * 60 * 2, // 2 minutos - datos considerados frescos
    refetchInterval: 1000 * 60 * 2, // Refetch cada 2 minutos en background
    refetchIntervalInBackground: false, // No refetch si la pestaña no está activa
    refetchOnMount: 'always', // Siempre traer data fresca al abrir el menú
    refetchOnWindowFocus: true, // Refetch cuando vuelve a la pestaña del navegador
  });

  // Calcular si hay notificaciones no vistas
  const sugerenciasNoVistas = sugerencias.filter((sugerencia: { visto?: boolean }) => !sugerencia.visto);
  const cantidadNoVistas = sugerenciasNoVistas.length;
  const tieneNotificaciones = cantidadNoVistas > 0;

  // Efecto para mostrar toast cuando hay nuevas sugerencias
  useEffect(() => {
    const esAumento = cantidadNoVistas > sugerenciasAnteriores.current;
    const noEstaEnPaginaSugerencias = !pathname?.includes('/sugerencias');
    
    if (tieneNotificaciones && esAumento && !globalToastMostrado && noEstaEnPaginaSugerencias) {
      console.log('🎉 Mostrando toast - nuevas sugerencias detectadas');
      toast.success('Tienes nuevas sugerencias', {
        duration: 2000,
        position: 'top-center',
        style: {
          background: 'linear-gradient(90deg, #212121 0%, #0f0e0e 100%)',
          color: 'white',
          fontWeight: '600',
          padding: '16px 20px',
          borderRadius: '12px',
          border: '2px solid #6b0909',
          boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
        },
        icon: '🔔',
      });
      globalToastMostrado = true;
      
      // Limpiar timeout anterior si existe
      if (globalResetTimeout) {
        clearTimeout(globalResetTimeout);
      }
      
      // Reset el flag después de 5 minutos para permitir nuevos toasts
      globalResetTimeout = setTimeout(() => {
        globalToastMostrado = false;
        globalResetTimeout = null;
      }, 5 * 60 * 1000);
    }

    // Actualizar la cantidad anterior
    sugerenciasAnteriores.current = cantidadNoVistas;
    
    // Si no hay sugerencias no vistas, resetear el flag global
    if (!tieneNotificaciones) {
      globalToastMostrado = false;
      if (globalResetTimeout) {
        clearTimeout(globalResetTimeout);
        globalResetTimeout = null;
      }
    }

    // Cleanup: cancelar timeout al desmontar el componente
    return () => {
      if (globalResetTimeout) {
        clearTimeout(globalResetTimeout);
      }
    };
  }, [cantidadNoVistas, tieneNotificaciones, pathname]);

  const limpiarNotificaciones = () => {
    console.log('🧹 Limpiando notificaciones del menú');
    globalToastMostrado = false;
    if (globalResetTimeout) {
      clearTimeout(globalResetTimeout);
      globalResetTimeout = null;
    }
  };

  const actualizarNotificaciones = () => {
    console.log('🔄 Actualizando notificaciones del menú');
    refetch(); // Refetch de TanStack Query
  };

  return {
    tieneNotificaciones,
    loading: isLoading,
    limpiarNotificaciones,
    actualizarNotificaciones
  };
};
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Admin } from "@/types/Admin";
import { API_URL } from "@/config/api";
import { mapSellerToVendedor, type SellerBack } from '@/utils/apiMappers';

// Clave de consulta para vendedores inactivos
const VENDEDORES_INACTIVOS_QUERY_KEY = ['vendedores', 'inactivos'];

// Función para obtener vendedores inactivos
const fetchVendedoresInactivos = async (): Promise<Admin[]> => {
  const baseUrl = `${API_URL}/sellers/inactive`;
  const res = await fetch(baseUrl, { credentials: 'include' });
  
  if (!res.ok) {
    return [];
  }
  
  let data;
  try {
    data = await res.json();
  } catch {
    data = [];
  }
  // Convertir de inglés a español
  return Array.isArray(data) ? data.map((seller: SellerBack) => mapSellerToVendedor(seller)) : [];
};

export function useVendedoresInactivos() {
  const queryClient = useQueryClient();

  const {
    data: vendedores = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: VENDEDORES_INACTIVOS_QUERY_KEY,
    queryFn: fetchVendedoresInactivos,
    staleTime: 5 * 60 * 1000, // 5 minutos - los datos se consideran frescos
    gcTime: 15 * 60 * 1000,   // 15 minutos - tiempo que permanecen en caché
    retry: 2, // Reintentar máximo 2 veces en caso de error
    refetchOnWindowFocus: false, // No refetch al cambiar de ventana
  });

  // Función para actualizar manualmente los datos (compatibilidad con código existente)
  const setVendedores = (newVendedores: Admin[] | ((prev: Admin[]) => Admin[])) => {
    if (typeof newVendedores === 'function') {
      queryClient.setQueryData(VENDEDORES_INACTIVOS_QUERY_KEY, (prev: Admin[] = []) => newVendedores(prev));
    } else {
      queryClient.setQueryData(VENDEDORES_INACTIVOS_QUERY_KEY, newVendedores);
    }
  };

  // Mutación para reactivar un vendedor inactivo
  const reactivarVendedorMutation = useMutation({
    mutationFn: async (vendedorId: number) => {
      const res = await fetch(
        `${API_URL}/sellers/${vendedorId}/reactivate`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
        }
      );

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Error al reactivar vendedor');
      }

      // Convertir la respuesta de inglés a español
      const backendResponse: SellerBack = await res.json();
      return mapSellerToVendedor(backendResponse);
    },
    onSuccess: (vendedorReact) => {
      // Remover el vendedor reactivado de la lista de inactivos
      queryClient.setQueryData(VENDEDORES_INACTIVOS_QUERY_KEY, (prev: Admin[] = []) =>
        prev.filter(v => v.id !== vendedorReact.id)
      );
      
      // Invalidar la caché de vendedores activos para que se actualice
      queryClient.invalidateQueries({ queryKey: ['vendedores'] });
    },
    onError: (error) => {
      console.error('Error al reactivar vendedor:', error);
    },
  });

  // Función para reactivar un vendedor inactivo (compatibilidad con código existente)
  const reactivarVendedor = async (
    vendedorId: number
  ): Promise<{ success: boolean; error?: string; vendedor?: Admin }> => {
    try {
      const vendedor = await reactivarVendedorMutation.mutateAsync(vendedorId);
      return { success: true, vendedor };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error de conexión al reactivar vendedor',
      };
    }
  };

  return [vendedores, setVendedores, refetch, reactivarVendedor] as const;
}

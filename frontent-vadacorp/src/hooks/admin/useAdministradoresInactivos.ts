import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Admin } from "@/types/Admin";
import { API_URL } from "@/config/api";

const ADMINISTRADORES_INACTIVOS_QUERY_KEY = ['administradores', 'inactivos'];

const fetchAdministradoresInactivos = async (): Promise<Admin[]> => {
  const baseUrl = `${API_URL}/admins/inactivos`;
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
  return Array.isArray(data) ? data : [];
};

export function useAdministradoresInactivos() {
  const queryClient = useQueryClient();

  const {
    data: administradores = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ADMINISTRADORES_INACTIVOS_QUERY_KEY,
    queryFn: fetchAdministradoresInactivos,
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    retry: 2,
    refetchOnWindowFocus: false,
  });

 

  const reactivarAdministradorMutation = useMutation({
    mutationFn: async (administradorId: number) => {
      const res = await fetch(
        `${API_URL}/admins/${administradorId}/reactivar`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
        }
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || errorData.error || 'Error al reactivar administrador');
      }

      return await res.json();
    },
    onSuccess: (administradorReact) => {
      queryClient.setQueryData(ADMINISTRADORES_INACTIVOS_QUERY_KEY, (prev: Admin[] = []) =>
        prev.filter(a => a.id !== administradorReact.id)
      );
      
      queryClient.invalidateQueries({ queryKey: ['administradores'] });
    },
    onError: (error) => {
      console.error('Error al reactivar administrador:', error);
    },
  });

  return { 
    administradores, 
    refetch, 
    reactivarAdministrador: reactivarAdministradorMutation.mutateAsync,
    isLoading,
    error 
  };
}


import type { Admin } from "@/types/Admin";
import { useQuery } from "@tanstack/react-query";
import { API_URL } from "@/config/api";

const fetchAdmins = async (): Promise<Admin[]> => {
  const res = await fetch(`${API_URL}/admins`, {
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error('Error al obtener administradores');
  }
  const data: Admin[] = await res.json();
  return Array.isArray(data) ? data : [];
};

export function useAdmins() {
  const {
    data: administradores = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['administradores'],
    queryFn: fetchAdmins,
    staleTime: 10 * 60 * 1000, // 10 minutos - los datos se consideran frescos
    gcTime: 30 * 60 * 1000,   // 30 minutos - tiempo que permanecen en caché
    retry: 2, // Reintentar máximo 2 veces en caso de error
    refetchOnWindowFocus: false, // No refetch al cambiar de ventana
  });

  return { administradores, isLoading, error, refetch } as const;
}
import { useQuery } from "@tanstack/react-query";
import type { Admin } from "@/types/Admin";
import { API_URL } from "@/config/api";
import { mapSellerToVendedor, type SellerBack } from '@/utils/apiMappers';

const fetchVendedores = async (): Promise<Admin[]> => {
  const res = await fetch(`${API_URL}/sellers`, {
    credentials: 'include'
  });
  
  if (!res.ok) {
    console.error('Error al obtener vendedores:', res.status);
    return [];
  }
  
  const backendData: SellerBack[] = await res.json();
  // Convertir de inglés a español
  return Array.isArray(backendData) ? backendData.map(mapSellerToVendedor) : [];
};

export function useVendedor() {
  const {
    data: vendedores = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['vendedores'],
    queryFn: fetchVendedores,
    staleTime: 10 * 60 * 1000, // 10 minutos - los datos se consideran frescos
    gcTime: 30 * 60 * 1000,   // 30 minutos - tiempo que permanecen en caché
    retry: 2, // Reintentar máximo 2 veces en caso de error
    refetchOnWindowFocus: false, // No refetch al cambiar de ventana
  });

  return { vendedores, isLoading, error, refetch } as const;
}
  
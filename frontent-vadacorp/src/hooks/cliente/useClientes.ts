import { useQuery } from '@tanstack/react-query';
import type { Cliente } from "@/types/Cliente";
import { API_URL } from "@/config/api";
import { mapClientToCliente, mapClientesFiltersToBack, type ClientBack } from '@/utils/apiMappers';

export interface ClientesFilters {
  vendedorId?: number | number[] | null;
  horario?: string;
  provincia?: string;
  ciudad?: string;
  estado?: string;
  nombre?: string;
  page?: number;
  limit?: number;
}

export interface PaginacionOptions {
  page?: number;
  limit?: number;
}

type UseClientesInput = ClientesFilters | number | null | undefined;

const normalizeFilters = (input: UseClientesInput): ClientesFilters => {
  if (typeof input === "number") {
    return { vendedorId: input };
  }
  if (input === null) {
    return { vendedorId: null };
  }
  if (input && typeof input === "object") {
    return input;
  }
  return {};
};

const buildQueryString = (filters: ClientesFilters, opciones: PaginacionOptions = {}) => {
  const params = new URLSearchParams();
  
  // Mapear filtros de español a inglés
  const backendFilters = mapClientesFiltersToBack(filters);
  
  Object.entries(backendFilters).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return;
    }

    if (key === "sellerId" && Array.isArray(value)) {
      value.forEach((id) => params.append("sellerId", String(id)));
    } else if (typeof value === "string" && value.trim()) {
      params.append(key, value.trim());
    } else if (typeof value === "number" && !Number.isNaN(value)) {
      params.append(key, String(value));
    }
  });

  if (opciones.page) params.append("page", String(opciones.page));
  if (opciones.limit) params.append("limit", String(opciones.limit));

  return params.toString();
};

export function useClientes(
  rawFilters: UseClientesInput = {},
  opciones: PaginacionOptions = {},
  options?: { enabled?: boolean }
) {
  const filtros = normalizeFilters(rawFilters);
  
  // Determinar si la consulta debe estar habilitada
  // Solo se habilita si no se especifica lo contrario o si se especifica enabled: true
  // Y si no es null explícitamente
  const shouldEnable = options?.enabled !== false && filtros.vendedorId !== null;
  
  const queryString = buildQueryString(filtros, opciones);

  const {
    data,
    isLoading,
    error,
    refetch,
  } = useQuery<{ clientes: Cliente[]; total: number }>({
    queryKey: ['clientes', filtros, opciones.page, opciones.limit],
    queryFn: async () => {
     

      const url = `${API_URL}/clients?${queryString}`;
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) {
        throw new Error("Error al cargar clientes");
      }

      const data = await res.json().catch(() => ({ clients: [], total: 0 }));
      if (Array.isArray(data)) {
        return { clientes: data.map((c: ClientBack) => mapClientToCliente(c)), total: data.length };
      } else {
        return {
          clientes: Array.isArray(data.clients) ? data.clients.map((c: ClientBack) => mapClientToCliente(c)) : [],
          total: typeof data.total === "number" ? data.total : 0
        };
      }
    },
    enabled: shouldEnable,
    staleTime: 5 * 60 * 1000, // 5 minutos - los datos se consideran frescos
    gcTime: 15 * 60 * 1000,   // 15 minutos - tiempo que permanecen en caché
    retry: 2, // Reintentar máximo 2 veces en caso de error
    refetchOnWindowFocus: false, // No refetch al cambiar de ventana
    placeholderData: (previousData) => previousData, // Mantiene datos previos mientras carga
  });

  return {
    clientes: data?.clientes ?? [],
    total: data?.total ?? 0,
    loading: isLoading,
    error,
    refetch,
  } as const;
}

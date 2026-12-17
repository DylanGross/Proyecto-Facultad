import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import type { Visita } from "@/types/Visita";
import { API_URL } from "@/config/api";
import { mapVisitToVisita, mapVisitasFiltersToBack, type VisitBack } from '@/utils/apiMappers';

import { useQuery } from '@tanstack/react-query';


export type VisitasFilters = {
  clienteId?: number;
  vendedorId?: number;
  vendedorIds?: number[];
  estado?: "realizada" | "pendiente";
  clasificacion?: string | null;
  fecha?: string;
  fechaInicio?: string;
  fechaFin?: string;
  hora?: string;
  clienteNombre?: string;
  clienteComercio?: string;
  vendedorNombre?: string;
  direccion?: string;
  comentario?: string;
  clienteProvincia?: string;
  clienteCiudad?: string;
};

export interface PaginacionOptions {
  page?: number;
  limit?: number;
}

export const NULL_CLASIFICACION_FILTER_VALUE = "__null__";

const buildQueryString = (filters: VisitasFilters, opciones: PaginacionOptions = {}) => {
  const params = new URLSearchParams();

  // Usar el mapper para convertir filtros de español a inglés
  const backendFilters = mapVisitasFiltersToBack(filters);

  // Construir query params desde los filtros mapeados
  Object.entries(backendFilters).forEach(([key, value]) => {
    if (value === null) {
      if (key === "classification") {
        params.set(key, NULL_CLASIFICACION_FILTER_VALUE);
      }
    } else if (Array.isArray(value)) {
      // Para arrays (como sellerIds), agregar múltiples parámetros
      const deduped = Array.from(new Set(value.filter(v => typeof v === "number" && !Number.isNaN(v))));
      deduped.forEach(v => params.append(key, String(v)));
    } else if (value !== undefined && value !== "") {
      params.set(key, String(value).trim());
    }
  });

  // Paginación
  if (opciones.page) params.set("page", String(opciones.page));
  if (opciones.limit) params.set("limit", String(opciones.limit));

  const queryString = params.toString();
  return queryString ? `?${queryString}` : "";
};

export function useVisitas(
  filters: VisitasFilters = {},
  opciones: PaginacionOptions = {},
  options?: { enabled?: boolean }
) {
  const queryString = buildQueryString(filters, opciones);

  const {
    data,
    isPending: isLoading,
    error,
    refetch,
  } = useQuery<{ visitas: Visita[]; total: number }>({
    queryKey: ['visitas', filters, opciones.page, opciones.limit],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/visits${queryString}`, {
        credentials: "include",
      });
      if (!res.ok) {
        toast.error("Error al cargar visitas");
        return { visitas: [], total: 0 };
      }
      const data = await res.json().catch(() => ({ visits: [], total: 0 }));
      // Convertir de inglés a español
      if (Array.isArray(data)) {
        return { visitas: data.map((v: VisitBack) => mapVisitToVisita(v)), total: data.length };
      } else {
        return {
          visitas: Array.isArray(data.visits) ? data.visits.map((v: VisitBack) => mapVisitToVisita(v)) : [],
          total: typeof data.total === "number" ? data.total : 0
        };
      }
    },
    enabled: options?.enabled ?? true,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
  });

  return {
    visitas: data?.visitas ?? [] as Visita[],
    total: data?.total ?? 0,
    loading: isLoading,
    error,
    filters,
    refetch,
  };
}

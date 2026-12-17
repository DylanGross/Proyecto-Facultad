import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import type { Vendedor } from "@/components/vendedor/VendedorMultiSelector";
import { API_URL } from "@/config/api";
import toast from 'react-hot-toast';
import { mapSugerenciaToSuggestion, mapSuggestionToSugerencia, type SuggestionBack } from '@/utils/apiMappers';


export type Sugerencia = {
  id: number;
  mensaje: string;
  fecha: string;
  administrador: { nombre: string; apellido: string };
  vendedores: Vendedor[];
  vistos: number;
  total_vendedores?: number;
  todos?: boolean;
  visto?: boolean; // Para el vendedor específico
  fecha_visto?: string;
};

export interface PaginacionOptions {
  page?: number;
  limit?: number;
}

export function useSugerencias(vendedores: Vendedor[], userId?: number, paginacion?: PaginacionOptions, soloNoVistosPorTodos?: boolean) {
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editMensaje, setEditMensaje] = useState<string>("");
  const queryClient = useQueryClient();

  // useQuery para obtener las sugerencias con caché
  const {
    data: queryData,
    isLoading: loading,
  } = useQuery<{ sugerencias: Sugerencia[]; total: number }>({
    queryKey: ['sugerencias-admin', userId, paginacion?.page, paginacion?.limit, soloNoVistosPorTodos],
    queryFn: async () => {
      if (!userId) {
        return { sugerencias: [], total: 0 };
      }

      // Construir query string con paginación y filtro
      const params = new URLSearchParams();
      if (paginacion?.page) params.set('page', String(paginacion.page));
      if (paginacion?.limit) params.set('limit', String(paginacion.limit));
      if (soloNoVistosPorTodos) params.set('onlyUnseenByAll', 'true');
      const queryString = params.toString() ? `?${params.toString()}` : '';

      const res = await fetch(`${API_URL}/suggestions${queryString}`, {
        credentials: 'include'
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }

      const data = await res.json();
      
      // Manejar respuesta con { suggestions, total } o array directo y convertir de inglés a español
      if (Array.isArray(data)) {
        return { sugerencias: data.map((s: SuggestionBack) => mapSuggestionToSugerencia(s)), total: data.length };
      }
      return { 
        sugerencias: (data.suggestions ?? []).map((s: SuggestionBack) => mapSuggestionToSugerencia(s)), 
        total: data.total ?? 0 
      };
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 2, // 2 minutos
    placeholderData: keepPreviousData, // Mantener datos anteriores mientras carga nuevos
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

  const sugerencias = queryData?.sugerencias;
  const total = queryData?.total ?? 0;

  // Mutation para agregar sugerencia
  const addMutation = useMutation({
    mutationFn: async ({ mensaje, vendedor }: { mensaje: string; vendedor: "todos" | number | number[] }) => {
      if (!userId) {
        throw new Error('Usuario no autenticado - userId es requerido');
      }

      let vendedoresSeleccionados: Vendedor[] = [];
      let todos = false;

      if (vendedor === "todos") {
        todos = true;
        vendedoresSeleccionados = vendedores;
      } else if (Array.isArray(vendedor)) {
        vendedoresSeleccionados = vendedores.filter(v => vendedor.includes(v.id));
      } else {
        vendedoresSeleccionados = vendedores.filter(v => v.id === vendedor);
      }

      const vendedoresIds = todos ? vendedores.map(v => v.id) : vendedoresSeleccionados.map(v => v.id);

      // Convertir de español a inglés antes de enviar al backend
      const backendData = mapSugerenciaToSuggestion({
        mensaje,
        vendedorIds: vendedoresIds,
        adminId: userId,
        fecha: new Date().toISOString()
      });

      const res = await fetch(`${API_URL}/suggestions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(backendData),
        credentials: 'include'
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Error ${res.status}: ${errorText}`);
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sugerencias-admin'] });
      toast.success('Sugerencia creada correctamente');
    },
    onError: (error) => {
      console.error('Error en addSugerencia:', error);
      toast.error('Error al crear la sugerencia');
    }
  });

  // Mutation para editar sugerencia
  const editMutation = useMutation({
    mutationFn: async ({ id, mensaje, vendedoresSeleccionados }: { 
      id: number; 
      mensaje: string; 
      vendedoresSeleccionados?: number[] | "todos" 
    }) => {
      interface PayloadEdit {
        mensaje: string;
        todos?: boolean;
        vendedores?: number[];
      }

      interface BackendPayloadEdit {
        message: string;
        all?: boolean;
        sellers?: number[];
      }

      const backendPayload: BackendPayloadEdit = { message: mensaje };

      if (vendedoresSeleccionados !== undefined) {
        if (vendedoresSeleccionados === "todos") {
          backendPayload.all = true;
          backendPayload.sellers = [];
        } else {
          backendPayload.all = false;
          backendPayload.sellers = vendedoresSeleccionados;
        }
      }

      const res = await fetch(`${API_URL}/suggestions/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(backendPayload),
        credentials: 'include'
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Error ${res.status}: ${errorText}`);
      }

      return { id, mensaje, vendedoresSeleccionados };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sugerencias-admin'] });
      setEditId(null);
      toast.success('Sugerencia actualizada correctamente');
    },
    onError: (error) => {
      console.error('Error en editSugerencia:', error);
      toast.error('Error al actualizar la sugerencia');
    }
  });

  // Mutation para eliminar sugerencia
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`${API_URL}/suggestions/${id}`, {
        method: "DELETE",
        credentials: 'include'
      });

      if (!res.ok) {
        throw new Error(`Error ${res.status}`);
      }

      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sugerencias-admin'] });
      toast.success('Sugerencia eliminada correctamente');
    },
    onError: (error) => {
      console.error('Error en deleteSugerencia:', error);
      toast.error('Error al eliminar la sugerencia');
    }
  });

  // Funciones wrapper para mantener la API existente
  const addSugerencia = async (mensaje: string, vendedor: "todos" | number | number[]) => {
    return addMutation.mutateAsync({ mensaje, vendedor });
  };

  const editSugerencia = async (id: number, mensaje: string, vendedoresSeleccionados?: number[] | "todos") => {
    // Buscar la sugerencia original para comparar
    const original = sugerencias?.find(s => s.id === id);
    if (!original) {
      console.error('No se encontró la sugerencia original');
      return false;
    }

    // Verificar si hubo cambios
    const mensajeCambio = mensaje !== original.mensaje;
    const todosCambio = vendedoresSeleccionados === "todos"
      ? !original.todos
      : original.todos;

    let vendedoresCambio = false;
    if (vendedoresSeleccionados !== "todos" && !todosCambio) {
      const vendedoresOriginales = (original.vendedores?.map(v => v.id) || []).sort().join(',');
      const vendedoresNuevos = Array.isArray(vendedoresSeleccionados)
        ? [...vendedoresSeleccionados].sort().join(',')
        : '';
      vendedoresCambio = vendedoresOriginales !== vendedoresNuevos;
    }

    // Si no hay cambios, no hacer nada
    if (!mensajeCambio && !todosCambio && !vendedoresCambio) {
      setEditId(null);
      return false;
    }

    await editMutation.mutateAsync({ id, mensaje, vendedoresSeleccionados });
    return true;
  };

  const deleteSugerencia = async (id: number) => {
    return deleteMutation.mutateAsync(id);
  };

  const filtered = useMemo(() => {
    if (!sugerencias) return undefined;
    let result = [...sugerencias];
    if (search.trim()) {
      result = result.filter((s) =>
        s.mensaje.toLowerCase().includes(search.toLowerCase()) ||
        s.vendedores?.some(v =>
          v.nombre.toLowerCase().includes(search.toLowerCase())
        )
      );
    }
    // ORDENAR POR FECHA: más nuevas primero
    result = result.sort((a, b) => {
      const fechaA = new Date(a.fecha || 0);
      const fechaB = new Date(b.fecha || 0);
      return fechaB.getTime() - fechaA.getTime();
    });
    return result;
  }, [sugerencias, search]);

  return {
    sugerencias,
    total,
    search,
    setSearch,
    editId,
    setEditId,
    editMensaje,
    setEditMensaje,
    addSugerencia,
    editSugerencia,
    deleteSugerencia,
    filtered,
    loading
  };
}

//hook específico para vendedores
export function useSugerenciasVendedor(vendedorId?: number, paginacion?: PaginacionOptions, soloNoVistos?: boolean) {
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();

  // useQuery para obtener las sugerencias del vendedor con caché
  const { 
    data: queryData, 
    isLoading: loading, 
    error 
  } = useQuery<{ sugerencias: Sugerencia[]; total: number }>({
    queryKey: ['sugerencias-vendedor-list', vendedorId, paginacion?.page, paginacion?.limit, soloNoVistos],
    queryFn: async () => {
      if (!vendedorId) {
        return { sugerencias: [], total: 0 };
      }

      // Construir query string con paginación y filtro
      const params = new URLSearchParams();
      if (paginacion?.page) params.set('page', String(paginacion.page));
      if (paginacion?.limit) params.set('limit', String(paginacion.limit));
      if (soloNoVistos) params.set('onlyUnseen', 'true');
      const queryString = params.toString() ? `?${params.toString()}` : '';

      const response = await fetch(`${API_URL}/suggestions/seller/${vendedorId}${queryString}`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Error ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      
      // Manejar respuesta con { suggestions, total } o array directo y convertir de inglés a español
      if (Array.isArray(data)) {
        const sugerencias = data.map((s: SuggestionBack) => ({
          ...mapSuggestionToSugerencia(s),
          visto: s.seen || false
        }));
        return { sugerencias, total: data.length };
      } else {
        const sugerencias = (data.suggestions ?? []).map((s: SuggestionBack) => ({
          ...mapSuggestionToSugerencia(s),
          visto: s.seen || false
        }));
        return { sugerencias, total: data.total ?? 0 };
      }
    },
    enabled: !!vendedorId, // Solo ejecutar si hay vendedorId
    staleTime: 1000 * 60 * 2, // 2 minutos - sincronizado con notificaciones
    placeholderData: keepPreviousData, // Mantener datos anteriores mientras carga nuevos
    refetchInterval: 1000 * 60 * 2, // Refetch cada 2 minutos en background
    refetchOnMount: 'always', // Siempre traer data fresca al abrir la página
    refetchOnWindowFocus: true, // Refetch cuando vuelve a la pestaña del navegador
    gcTime: 1000 * 60 * 10, // 10 minutos - tiempo en caché
  });

  const sugerencias = queryData?.sugerencias ?? [];
  const total = queryData?.total ?? 0;

  // useMutation para marcar sugerencia como vista
  const marcarComoVistoMutation = useMutation({
    mutationFn: async ({ sugerenciaId, visto }: { sugerenciaId: number; visto: boolean }) => {
      const response = await fetch(`${API_URL}/suggestions/${sugerenciaId}/mark-seen`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sellerId: vendedorId,
          seen: visto
        })
      });

      if (!response.ok) {
        throw new Error('Error al marcar como visto');
      }

      return { sugerenciaId, visto };
    },
    // Optimistic update: actualizar UI antes de que el servidor responda
    onMutate: async ({ sugerenciaId, visto }: { sugerenciaId: number; visto: boolean }) => {
      // Cancelar queries en progreso para evitar sobrescribir el update optimista
      await queryClient.cancelQueries({ queryKey: ['sugerencias-vendedor-list', vendedorId] });

      // Guardar snapshot del estado anterior por si falla
      const previousData = queryClient.getQueryData<{ sugerencias: Sugerencia[]; total: number }>(['sugerencias-vendedor-list', vendedorId]);

      // Actualizar optimísticamente
      queryClient.setQueryData<{ sugerencias: Sugerencia[]; total: number }>(
        ['sugerencias-vendedor-list', vendedorId],
        (old) => {
          if (!old) return old;
          return {
            ...old,
            sugerencias: old.sugerencias.map((s: Sugerencia) => 
              s.id === sugerenciaId 
                ? { ...s, visto: visto, fecha_visto: visto ? new Date().toISOString() : undefined }
                : s
            )
          };
        }
      );

      return { previousData };
    },
    // Si falla, revertir al estado anterior
    onError: (err: Error, _variables: { sugerenciaId: number; visto: boolean }, context?: { previousData?: { sugerencias: Sugerencia[]; total: number } }) => {
      if (context?.previousData) {
        queryClient.setQueryData(['sugerencias-vendedor-list', vendedorId], context.previousData);
      }
      console.error('Error al marcar como visto:', err);
    },
    // Siempre refrescar después de éxito o error
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['sugerencias-vendedor-list', vendedorId] });
      // También invalidar el contador de notificaciones
      queryClient.invalidateQueries({ queryKey: ['sugerencias-vendedor', vendedorId] });
    },
  });

  const marcarComoVisto = (sugerenciaId: number, visto: boolean) => {
    return marcarComoVistoMutation.mutateAsync({ sugerenciaId, visto });
  };

  const filtered = useMemo(() => {
    let result = sugerencias;
    
    if (search.trim()) {
      result = result.filter((s: Sugerencia) =>
        s.mensaje.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    // ORDENAR POR FECHA: más nuevas primero
    result = result.sort((a: Sugerencia, b: Sugerencia) => {
      const fechaA = new Date(a.fecha || 0);
      const fechaB = new Date(b.fecha || 0);
      return fechaB.getTime() - fechaA.getTime();
    });
    
    return result;
  }, [sugerencias, search]);

  return {
    sugerencias,
    total,
    search,
    setSearch,
    filtered,
    loading,
    error: error?.message || null,
    marcarComoVisto
  };
}

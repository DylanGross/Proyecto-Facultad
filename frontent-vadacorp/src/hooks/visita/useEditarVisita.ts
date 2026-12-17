import { Visita } from "@/types/Visita";
import { API_URL } from "@/config/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { mapVisitaToVisit, mapVisitToVisita, type VisitBack } from '@/utils/apiMappers';

// 🔧 Helper: Transformar fecha de DD/MM/YYYY a YYYY-MM-DD
function normalizarFecha(fecha?: string): string | undefined {
  if (!fecha) return undefined;
  
  // Si ya está en formato YYYY-MM-DD, retornar tal cual
  if (/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return fecha;
  }
  
  // Si está en formato DD/MM/YYYY, convertir
  if (fecha.includes('/')) {
    const parts = fecha.split('/');
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
  }
  
  return fecha;
}

// 🔧 Helper: Preparar el payload para enviar al backend
function prepararPayload(id: number, data: Partial<Visita>) {
  // Eliminar el id del body ya que va en la URL
  const { id: _, ...dataWithoutId } = data;
  
  // Convertir de español a inglés
  const backendData = mapVisitaToVisit({
    ...dataWithoutId,
    // Normalizar fecha si existe
    fecha: normalizarFecha(dataWithoutId.fecha),
  });
  
  return backendData;
}

export function useEditarVisita() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Visita> }) => {
      const payload = prepararPayload(id, data);
      
      const res = await fetch(`${API_URL}/visits/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      
      if (!res.ok) {
        throw new Error('Error al editar la visita');
      }
      
      // Convertir la respuesta de inglés a español
      const backendResponse: VisitBack = await res.json();
      return mapVisitToVisita(backendResponse);
    },
    onSuccess: () => {
      // Invalidar la caché para actualizar la lista de visitas
      queryClient.invalidateQueries({ queryKey: ['visitas'] });
    },
  });

  // Función wrapper para mantener la interfaz original
  const editarVisita = (id: number, data: Partial<Visita>) => {
    return mutation.mutateAsync({ id, data });
  };

  return { 
    editarVisita,
    loading: mutation.isPending,
    error: mutation.error?.message || null,
  };
}

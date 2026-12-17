import { API_URL } from '@/config/api';
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { mapVisitaToVisit, mapVisitToVisita, type VisitBack } from '@/utils/apiMappers';

interface CompletarVisitaData {
  comentario: string;
  clasificacion: string;
  horaFin: string;
  hora: string;
}

export function useCompletarVisita() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ visitaId, data }: { visitaId: number; data: CompletarVisitaData }) => {
      // Convertir de español a inglés usando el mapper
      const backendData = mapVisitaToVisit({
        estado: true,
        comentario: data.comentario,
        clasificacion: data.clasificacion,
        horaFin: data.horaFin,
        hora: data.hora,
      });
      
      const res = await fetch(`${API_URL}/visits/${visitaId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(backendData),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || `Error ${res.status}: ${res.statusText}`);
      }

      // Convertir la respuesta de inglés a español
      const backendResponse: VisitBack = await res.json();
      return mapVisitToVisita(backendResponse);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visitas'] });
    },
  });

  // Función wrapper para mantener la interfaz del componente
  const completarVisita = (visitaId: number, data: CompletarVisitaData) => {
    return mutation.mutateAsync({ visitaId, data });
  };

  return {
    completarVisita,
    loading: mutation.isPending,
    error: mutation.error?.message || null,
  };
}
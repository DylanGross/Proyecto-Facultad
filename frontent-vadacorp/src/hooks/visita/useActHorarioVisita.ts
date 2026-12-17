import { API_URL } from '@/config/api';
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Visita } from '@/types/Visita';
import { mapVisitaToVisit, mapVisitToVisita, type VisitBack } from '@/utils/apiMappers';


export function useActualizarHorarioVisita() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ id, fecha, hora, horaFin }: { id: number; fecha?: string; hora?: string; horaFin?: string }) => {
      // Convertir de español a inglés usando el mapper
      const backendData = mapVisitaToVisit({
        fecha,
        hora,
        horaFin,
      });
      
      const res = await fetch(`${API_URL}/visits/schedule/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(backendData),
      });
       if (!res.ok) {
        throw new Error('Error al actualizar horario de la visita');
      }
      
      // Convertir la respuesta de inglés a español
      const backendResponse: VisitBack = await res.json();
      return mapVisitToVisita(backendResponse);
    },
    onMutate: async ({ id, fecha, hora, horaFin }) => {
      // Cancelar queries en progreso para evitar sobrescribir el optimistic update
      await queryClient.cancelQueries({ queryKey: ['visitas'] });

      // Guardar snapshot del estado anterior por si hay error
      const previousVisitas = queryClient.getQueriesData<Visita[]>({ queryKey: ['visitas'] });

      // Actualizar optimistamente todas las queries de visitas
      queryClient.setQueriesData<Visita[]>({ queryKey: ['visitas'] }, (old) => {
        if (!Array.isArray(old)) return old;
        return old.map((visita) => 
          visita.id === id 
            ? { ...visita, fecha: fecha ?? visita.fecha, hora: hora ?? visita.hora, horaFin: horaFin ?? visita.horaFin }
            : visita
        );
      });

      return { previousVisitas };
    },
    onError: (err, variables, context) => {
      // Restaurar el estado anterior si hay error
      if (context?.previousVisitas) {
        context.previousVisitas.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
    },
    onSettled: () => {
      // Invalidar y refetch después de la mutación para sincronizar con el servidor
      queryClient.invalidateQueries({ queryKey: ['visitas'] });
    },
  });

  const actualizarHorario = (id: number, fecha: string, hora?: string, horaFin?: string) => {
    return mutation.mutateAsync({ id, fecha, hora, horaFin });
  };

  return {
    actualizarHorario,
    loading: mutation.isPending,
    error: mutation.error?.message || null,
  };
}
import { Visita } from "@/types/Visita";
import { API_URL } from "@/config/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { mapVisitaToVisit, mapVisitToVisita, type VisitBack } from '@/utils/apiMappers';


export function useAddVisita() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (data: Partial<Visita>) => {
      // Convertir de español a inglés antes de enviar al backend
      const backendData = mapVisitaToVisit(data);
      
      const res = await fetch(`${API_URL}/visits`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(backendData),
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: "Error al crear la visita" }));
        throw new Error(errorData.error || "Error al crear la visita");
      }
      
      // Convertir la respuesta de inglés a español
      const backendResponse: VisitBack = await res.json();
      return mapVisitToVisita(backendResponse);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visitas'] });
    },
  });  
  return {
    addVisita: mutation.mutateAsync,
    loading: mutation.isPending,
    error: mutation.error?.message || null,
  }    
      
  };
  
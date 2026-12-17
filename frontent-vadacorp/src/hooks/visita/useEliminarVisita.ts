// frontend-vadacorp/src/hooks/visita/useDeleteVisita.ts
"use client";

// Este hook ya no es necesario si usas useVisitas()
// Pero lo puedes mantener si lo usas en otros lugares

import { toast } from "react-hot-toast";
import { API_URL } from "@/config/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";



export function useDeleteVisita() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`${API_URL}/visits/${id}`, {
        method: "DELETE",
        credentials: "include"
      });
      
      if (!res.ok) {
        throw new Error('Error al eliminar la visita');
      }
      
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visitas'] });
    },
  });

  return { 
    deleteVisita: mutation.mutateAsync,
    loading: mutation.isPending,
    error: mutation.error?.message || null,
  };
}

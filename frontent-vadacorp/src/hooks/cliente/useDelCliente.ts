import { useState } from "react";
import { API_URL } from "@/config/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";


export function useDelCliente() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`${API_URL}/clients/${id}`, {
        method: "DELETE",
        credentials: 'include'
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || 'Error al eliminar el cliente');
      }

    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clientes'] });
      queryClient.invalidateQueries({ queryKey: ['visitas'] });
    },
  });
  return {
    deleteCliente: mutation.mutateAsync,
    loading: mutation.isPending,
    error: mutation.error?.message || null,

  }
}
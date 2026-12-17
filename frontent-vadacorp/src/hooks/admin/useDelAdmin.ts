import { useState } from "react";
import { API_URL } from "@/config/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";


export function useDelAdmin() {
  const queryClient = useQueryClient();
  
  const mutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`${API_URL}/admins/${id}`, {
        method: "DELETE",
         credentials: 'include'
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || 'Error al eliminar el administrador');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['administradores'] });
    },
  });

  return {
    deleteAdmin: mutation.mutateAsync,
    loading: mutation.isPending,
    error: mutation.error?.message || null,
  };
}

   
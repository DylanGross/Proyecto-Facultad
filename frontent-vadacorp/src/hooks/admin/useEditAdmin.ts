import { useState } from "react";
import type { Admin } from "@/types/Admin";
import { API_URL } from "@/config/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";


export function useEditAdmin() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Admin> }) => {
      const { id: _, usuarioId: __, ...dataWithoutId } = data;

      const res = await fetch(`${API_URL}/admins/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: 'include',
        body: JSON.stringify(dataWithoutId),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || 'Error al actualizar');
      }
        return await res.json();




    },    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['administradores'] });
    },
  }); 
  return {
    editAdmin: mutation.mutateAsync,
    loading: mutation.isPending,
    error: mutation.error?.message || null,
  };
    }
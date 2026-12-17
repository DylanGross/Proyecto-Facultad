import type { Admin } from "@/types/Admin";
import { API_URL } from "@/config/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useAddAdmin() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (data: Omit<Admin, 'id' | 'activo'>) => {
      const res = await fetch(`${API_URL}/admins`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || 'Error al crear el administrador');
      }
      
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['administradores'] });
    },
  });
  
  return {
    addAdmin: mutation.mutateAsync,
    loading: mutation.isPending,
    error: mutation.error?.message || null,
  };
}
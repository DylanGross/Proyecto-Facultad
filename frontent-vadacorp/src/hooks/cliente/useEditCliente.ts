import type { Cliente } from "@/types/Cliente";
import { API_URL } from "@/config/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { mapClienteToClient, mapClientToCliente, type ClientBack } from '@/utils/apiMappers';
import { translateError } from '@/utils/errorTranslations';


export function useEditCliente() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Cliente> }) => {
      // Eliminar el id del body ya que va en la URL
      const { id: _, ...dataWithoutId } = data;
      
      // Convertir de español a inglés antes de enviar al backend
      const backendData = mapClienteToClient(dataWithoutId);

      const res = await fetch(`${API_URL}/clients/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(backendData),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        const errorCode = errorData.error || "Error al actualizar el cliente";
        throw new Error(translateError(errorCode));
      }
      
      // Convertir la respuesta de inglés a español
      const backendResponse: ClientBack = await res.json();
      return mapClientToCliente(backendResponse);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clientes'] });
      queryClient.invalidateQueries({ queryKey: ['visitas'] });
    },
  });

  // Función wrapper para combinar id y data en un solo objeto
  const editCliente = (id: number, data: Partial<Cliente>) => {
    return mutation.mutateAsync({ id, data });
  };

  return {
    editCliente,
    loading: mutation.isPending,
    error: mutation.error?.message || null,
  };
}

  



 
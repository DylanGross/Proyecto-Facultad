import { useMutation, useQueryClient } from "@tanstack/react-query";
import { API_URL } from "@/config/api";
import type { Cliente } from "@/types/Cliente";
import { mapClienteToClient, mapClientToCliente, type ClientBack } from '@/utils/apiMappers';

interface ReactivarClienteParams {
  clienteId: number;
  datosActualizados?: Partial<Cliente>;
}

export function useReactivarCliente() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ clienteId, datosActualizados }: ReactivarClienteParams) => {
      // Eliminar el id del body si existe
      const { id: _, ...dataWithoutId } = datosActualizados || {};
      
      // Convertir de español a inglés antes de enviar al backend
      const backendData = Object.keys(dataWithoutId).length > 0 ? mapClienteToClient(dataWithoutId) : {};
      
      const res = await fetch(
        `${API_URL}/clients/${clienteId}/reactivate`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify(backendData),
        }
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Error al reactivar cliente');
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

  return {
    reactivarCliente: mutation.mutateAsync,
    loading: mutation.isPending,
    error: mutation.error?.message || null,
  };
}

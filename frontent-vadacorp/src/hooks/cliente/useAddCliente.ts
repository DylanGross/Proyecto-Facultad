import { useState } from "react";
import type { Cliente } from "@/types/Cliente";
import { API_URL } from "@/config/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { mapClienteToClient, mapClientToCliente, type ClientBack } from '@/utils/apiMappers';
import { translateError } from '@/utils/errorTranslations';


export function useAddCliente() {
  const queryClient = useQueryClient();


  const mutation = useMutation({
    mutationFn: async (data: Omit<Cliente, 'id' | 'activo' | 'vendedor'>) => {
      // Convertir de español a inglés antes de enviar al backend
      const backendData = mapClienteToClient(data);
      
      const res = await fetch(`${API_URL}/clients`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(backendData),
      });
      
      if (!res.ok){
        const errorData = await res.json();
        const errorCode = errorData.error || "Error al crear el cliente";
        throw new Error(translateError(errorCode));
      }

      // Convertir la respuesta de inglés a español
      const backendResponse: ClientBack = await res.json();
      return mapClientToCliente(backendResponse);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clientes'] });
    },
  });
  return {
    addCliente: mutation.mutateAsync,
    loading: mutation.isPending,
    error: mutation.error?.message || null,
  }
}
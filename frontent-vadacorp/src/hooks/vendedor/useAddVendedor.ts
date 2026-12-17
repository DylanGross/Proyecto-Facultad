import { useState } from "react";
import type { Admin } from "@/types/Admin";
import { API_URL } from "@/config/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { mapVendedorToSellerCreate, mapSellerToVendedor, type SellerBack } from '@/utils/apiMappers';
import { translateError } from '@/utils/errorTranslations';


export function useAddVendedor() {
  
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (data: Omit<Admin, 'id' | 'activo'>) => {
      // Convertir de español a inglés antes de enviar al backend
      const backendData = mapVendedorToSellerCreate(data);
      
      const res = await fetch(`${API_URL}/sellers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(backendData),
      });
      if (!res.ok) {
        const errorData = await res.json();
        const errorCode = errorData.error || "Error al crear el vendedor";
        throw new Error(translateError(errorCode));
      }
      
      // Convertir la respuesta de inglés a español
      const backendResponse: SellerBack = await res.json();
      return mapSellerToVendedor(backendResponse);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendedores'] });
    },
  });
  return {
    addVendedor: mutation.mutateAsync,
    loading: mutation.isPending,
    error: mutation.error?.message || null,
  }
    }

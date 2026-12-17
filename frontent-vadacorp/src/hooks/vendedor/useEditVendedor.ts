import { useState } from "react";
import type { Admin } from "@/types/Admin";
import { API_URL } from "@/config/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { mapVendedorToSeller, mapSellerToVendedor, type SellerBack } from '@/utils/apiMappers';


export function useEditVendedor() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: async ({ id, data }: { id: number; data: Partial<Omit<Admin, 'id' | 'activo'>> }) => {
            // Convertir de español a inglés antes de enviar al backend
            const backendData = mapVendedorToSeller(data);
            
            const res = await fetch(`${API_URL}/sellers/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: 'include',
                body: JSON.stringify(backendData),
            });
            if (!res.ok){
                throw new Error("Error al actualizar el vendedor");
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
    editVendedor: mutation.mutateAsync,
    loading: mutation.isPending,
    error: mutation.error?.message || null,
  };
}
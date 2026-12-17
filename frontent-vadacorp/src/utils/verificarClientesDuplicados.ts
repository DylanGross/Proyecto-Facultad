import { API_URL } from "@/config/api";
import type { Cliente } from "@/types/Cliente";

interface ClienteInactivoConVendedor extends Cliente {
  vendedor?: {
    nombre: string;
    apellido: string;
  };
}

export async function verificarClientesInactivosDuplicados(
  email: string,
  telefono: string
): Promise<ClienteInactivoConVendedor[]> {
  try {
    const params = new URLSearchParams();
    if (email) params.append('email', email);
    if (telefono) params.append('telefono', telefono);

    const res = await fetch(
      `${API_URL}/clients/inactives/duplicates?${params.toString()}`,
      {
        credentials: 'include',
      }
    );

    if (!res.ok) {
      console.error('Error al verificar clientes inactivos duplicados');
      return [];
    }

    const data = await res.json();
    return data || [];
  } catch (error) {
    console.error('Error al verificar clientes inactivos duplicados:', error);
    return [];
  }
}

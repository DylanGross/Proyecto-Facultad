import { API_URL } from '@/config/api';

export interface ValidacionEliminacion {
  puedeEliminar: boolean;
  tieneVisitasPendientes?: boolean;
  mensaje?: string;
}

export function useValidarEliminarCliente() {
  async function validarEliminacion(clienteId: number): Promise<ValidacionEliminacion> {
    try {
      // Obtener información del cliente
      const resCliente = await fetch(`${API_URL}/clients/${clienteId}`, {
        credentials: 'include'
      });
      
      if (!resCliente.ok) {
        return { 
          puedeEliminar: false, 
          mensaje: 'Error al verificar el cliente.' 
        };
      }
      
      const cliente = await resCliente.json();
      
      // Verificar si el cliente está inactivo (usar 'active' porque viene del backend en inglés)
      if (!cliente.active) {
        return { 
          puedeEliminar: false, 
          mensaje: 'No se puede eliminar un cliente inactivo.' 
        };
      }
      
      // Obtener las visitas del cliente
      const resVisitas = await fetch(`${API_URL}/visits?clienteId=${clienteId}`, {
        credentials: 'include'
      });
      
      if (!resVisitas.ok) {
        return { 
          puedeEliminar: false, 
          mensaje: 'Error al verificar las visitas.' 
        };
      }
      
      const dataVisitas = await resVisitas.json();
      const visitas = dataVisitas.visitas || dataVisitas || [];
      
      // Verificar si tiene visitas pendientes (estado = false)
      const tieneVisitasPendientes = Array.isArray(visitas) && visitas.some((visita: { estado: boolean }) => !visita.estado);
      
      // Si tiene visitas pendientes, permitir eliminación pero con advertencia
      if (tieneVisitasPendientes) {
        return { 
          puedeEliminar: true,
          tieneVisitasPendientes: true,
          mensaje: 'El cliente tiene visitas pendientes.' 
        };
      }
      
      return { puedeEliminar: true, tieneVisitasPendientes: false };
      
    } catch (error) {
      console.error('Error al validar eliminación:', error);
      return { 
        puedeEliminar: false, 
        mensaje: 'Error al verificar el cliente.' 
      };
    }
  }
  
  return { validarEliminacion };
}

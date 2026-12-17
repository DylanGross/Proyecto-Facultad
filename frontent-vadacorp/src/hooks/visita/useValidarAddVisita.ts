// Hook de validación para visitas
import { useCallback } from "react";

export interface Visita {
  clienteId: number;
  vendedorId: number;
  clasificacion: string;
  fecha: string;
  hora: string;
  direccion: string;
  horarioLaboral: string;
  nombreComercio: string;
}

export interface VisitaErrores {
  clienteId?: string;
  vendedorId?: string;
  clasificacion?: string;
  fecha?: string;
  hora?: string;
  direccion?: string;
  provincia?: string;
  ciudad?: string;
  horarioLaboral?: string;
  nombreComercio?: string;
  general?: string;
}

export function useValidarAddVisita() {
  const validar = useCallback((visita: Partial<Visita & { provincia?: string; ciudad?: string }>): VisitaErrores => {
    const errores: VisitaErrores = {};

    // Cliente
    if (!visita.clienteId) errores.clienteId = "Debe seleccionar un cliente";

    // Fecha - Solo validar que exista, sin restricción de fecha pasada
    if (!visita.fecha) {
      errores.fecha = "La fecha es obligatoria";
    }

    // Hora
    if (!visita.hora || visita.hora.trim() === "") {
      errores.hora = "La hora es obligatoria";
    }

    // Dirección
    if (!visita.direccion || visita.direccion.trim() === "") {
      errores.direccion = "La dirección es obligatoria";
    }

    // Provincia
    if (!visita.provincia || visita.provincia.trim() === "") {
      errores.provincia = "La provincia es obligatoria";
    }

    // Ciudad
    if (!visita.ciudad || visita.ciudad.trim() === "") {
      errores.ciudad = "La ciudad es obligatoria";
    }

    return errores;
  }, []);

  return { validar };
}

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
  horarioLaboral?: string;
  nombreComercio?: string;
  general?: string;
}

export function useValidarVisita() {
  const validar = useCallback((visita: Partial<Visita>): VisitaErrores => {
    const errores: VisitaErrores = {};
    // Cliente, vendedor y clasificación: solo validar que se haya seleccionado algo
    if (!visita.clienteId) errores.clienteId = "Debe seleccionar un cliente";
    if (!visita.vendedorId) errores.vendedorId = "Debe seleccionar un vendedor";
    if (!visita.clasificacion || visita.clasificacion === "") errores.clasificacion = "Debe seleccionar una clasificación";

    

    // Fecha: debe existir y ser igual o mayor a la fecha actual
    if (!visita.fecha) {
      errores.fecha = "La fecha es obligatoria";
    } else {
      const hoy = new Date();
      const fechaVisita = new Date(visita.fecha);
      // Comparar solo fecha, no hora
      hoy.setHours(0,0,0,0);
      fechaVisita.setHours(0,0,0,0);
      if (fechaVisita < hoy) {
        errores.fecha = "No se puede registrar una visita en una fecha pasada";
      }
    }

    // Comercio: debe tener nombre
    if (!visita.nombreComercio || visita.nombreComercio.trim() === "") {
      errores.nombreComercio = "El nombre de comercio es obligatorio";
    }

    // Dirección: debe existir
    if (!visita.direccion || visita.direccion.trim() === "") errores.direccion = "La dirección es obligatoria";

    return errores;
  }, []);

  return { validar };
}

// Hook de validación para completar visitas
import { useCallback } from "react";

export interface CompletarVisitaData {
  hora?: string;
  horaFin?: string;
  clasificacion?: string;
  comentario?: string;
  fechaVisita?: string; // Agregamos la fecha de la visita para validarla
}

export interface CompletarVisitaErrores {
  hora?: string;
  horaFin?: string;
  clasificacion?: string;
  comentario?: string;
  general?: string; // Para errores de fecha
}

export function useValidarCompVisita() {
  const validar = useCallback((data: CompletarVisitaData): CompletarVisitaErrores => {
    const errores: CompletarVisitaErrores = {};

    // Validar que la visita sea de hoy o anterior
    if (data.fechaVisita) {
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      
      let fechaVisita: Date;
      
      // Parsear la fecha según el formato recibido
      // Formato YYYY-MM-DD (del backend)
      if (/^\d{4}-\d{2}-\d{2}$/.test(data.fechaVisita)) {
        const [anio, mes, dia] = data.fechaVisita.split('-').map(Number);
        fechaVisita = new Date(anio, mes - 1, dia, 0, 0, 0, 0);
      }
      // Formato DD/MM/YYYY (formateado en UI)
      else if (/^\d{2}\/\d{2}\/\d{4}$/.test(data.fechaVisita)) {
        const [dia, mes, anio] = data.fechaVisita.split('/').map(Number);
        fechaVisita = new Date(anio, mes - 1, dia, 0, 0, 0, 0);
      }
      else {
        return errores;
      }
      
      if (fechaVisita > hoy) {
        errores.general = 'No se puede completar una visita futura. Solo se pueden completar visitas de hoy o anteriores.';
        return errores; // Retornar inmediatamente si la fecha es futura
      }

      // Si la visita es HOY, validar que la hora ya haya pasado
      const ahora = new Date();
      const esHoy = fechaVisita.getTime() === hoy.getTime();
      
      if (esHoy && data.hora) {
        const [horaVisita, minutoVisita] = data.hora.split(':').map(Number);
        const horaActual = ahora.getHours();
        const minutoActual = ahora.getMinutes();
        
        const minutosVisita = horaVisita * 60 + minutoVisita;
        const minutosActuales = horaActual * 60 + minutoActual;
        
        if (minutosVisita > minutosActuales) {
          errores.general = 'No se puede completar una visita que aún no ha ocurrido. La hora programada es futura.';
          return errores;
        }
      }

      // Si la visita es HOY, validar que la hora final no sea futura
      if (esHoy && data.horaFin) {
        const [horaFin, minutoFin] = data.horaFin.split(':').map(Number);
        const horaActual = ahora.getHours();
        const minutoActual = ahora.getMinutes();
        
        const minutosFin = horaFin * 60 + minutoFin;
        const minutosActuales = horaActual * 60 + minutoActual;
        
        if (minutosFin > minutosActuales) {
          errores.horaFin = 'La hora final no puede ser mayor a la hora actual';
        }
      }
    }

    // Validar hora de inicio
    if (!data.hora || data.hora.trim() === '') {
      errores.hora = 'La hora de inicio es obligatoria';
    }

    // Validar hora final
    if (!data.horaFin || data.horaFin.trim() === '') {
      errores.horaFin = 'La hora final es obligatoria';
    }

    // Validar que horaFin > hora (solo si ambas existen)
    if (data.hora && data.horaFin && data.horaFin <= data.hora) {
      errores.horaFin = 'La hora final debe ser posterior a la hora de inicio';
    }

    // Validar clasificación
    if (!data.clasificacion || data.clasificacion.trim() === '') {
      errores.clasificacion = 'Por favor selecciona una clasificación';
    }

    // Validar comentario
    const comentarioLimpio = data.comentario?.trim() || '';
    if (comentarioLimpio.length === 0) {
      errores.comentario = 'El comentario es obligatorio';
    } else if (comentarioLimpio.length < 10) {
      errores.comentario = 'El comentario debe tener al menos 10 caracteres';
    }

    return errores;
  }, []);

  return { validar };
}

'use client';
import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { useValidarCompVisita } from '@/hooks/visita/useValidarCompVisita';
import { capitalizarPrimeraLetra } from '@/utils/capitalize';

interface CompletarVisitaModalProps {
  visita?: {
    id: string | number;
    clienteNombre: string;
    fecha: string;
    hora: string;
  };
  onConfirm: (data: { comentario: string; clasificacion: string; horaFin: string; hora: string }) => Promise<void>;
  onClose: () => void;
}

const clasificaciones = [
  { value: 'Fallida', label: 'Fallida' },
  { value: 'Concretada', label: 'Concretada' },
  { value: 'Cotizado', label: 'Cotizado' },
  { value: 'Compró', label: 'Compró' },
];

export default function CompletarVisitaModal({ visita, onConfirm, onClose }: CompletarVisitaModalProps) {
  const [comentario, setComentario] = useState('');
  const [clasificacion, setClasificacion] = useState('');
  const [hora, setHora] = useState(visita?.hora || '');
  const [horaFin, setHoraFin] = useState('');
  const [loading, setLoading] = useState(false);
  
  interface ErroresCompletarVisita {
    comentario?: string;
    clasificacion?: string;
    hora?: string;
    horaFin?: string;
    general?: string;
  }
  
  const [errores, setErrores] = useState<ErroresCompletarVisita>({});
  const [formEnviado, setFormEnviado] = useState(false);

  const { validar } = useValidarCompVisita();

  if (!visita) return null;

  const handleChange = (campo: string, valor: string) => {
    // Capitalizar primera letra para comentario
    const valorFinal = campo === 'comentario' ? capitalizarPrimeraLetra(valor) : valor;
    
    // Actualizar el campo correspondiente
    switch (campo) {
      case 'hora':
        setHora(valorFinal);
        break;
      case 'horaFin':
        setHoraFin(valorFinal);
        break;
      case 'clasificacion':
        setClasificacion(valorFinal);
        break;
      case 'comentario':
        setComentario(valorFinal);
        break;
    }

    // Si ya intentó enviar, revalidar en cada cambio
    if (formEnviado) {
      const data = {
        hora: campo === 'hora' ? valorFinal : hora,
        horaFin: campo === 'horaFin' ? valorFinal : horaFin,
        clasificacion: campo === 'clasificacion' ? valorFinal : clasificacion,
        comentario: campo === 'comentario' ? valorFinal : comentario,
        fechaVisita: visita?.fecha, // Pasamos la fecha de la visita
      };
      const nuevosErrores = validar(data);
      setErrores(nuevosErrores);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormEnviado(true);

    const data = {
      hora,
      horaFin,
      clasificacion,
      comentario,
      fechaVisita: visita?.fecha, // Validar la fecha
    };

    const erroresVal = validar(data);
    setErrores(erroresVal);

    if (Object.keys(erroresVal).length > 0) {
      return;
    }

    setLoading(true);
    try {
      await onConfirm({ comentario: comentario.trim(), clasificacion, horaFin, hora });
      onClose();
    } catch (error) {
      console.error('Error al completar visita:', error);
      toast.error('Error al completar la visita');
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="fixed inset-0 flex items-center justify-center z-50  bg-white/5 backdrop-blur-[2px]">
        <div className="bg-white rounded-2xl p-8 shadow-lg max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Completar Visita</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl font-bold cursor-pointer"
              disabled={loading}
            >
              ×
            </button>
        </div>

        <div className="mb-6">
          <p className="text-gray-600 mb-2">
            <strong>Cliente:</strong> {visita.clienteNombre}
          </p>
          <p className="text-gray-600 mb-4">
            <strong>Fecha:</strong> {visita.fecha}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {errores.general && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
              {errores.general}
            </div>
          )}
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Hora de inicio *
            </label>
            <input
              type="time"
              value={hora}
              onChange={(e) => handleChange('hora', e.target.value)}
              className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 text-black ${
                errores.hora ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
              }`}
              disabled={loading}
            />
            {errores.hora && (
              <p className="text-red-600 text-sm mt-1">{errores.hora}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Hora final *
            </label>
            <input
              type="time"
              value={horaFin}
              onChange={(e) => handleChange('horaFin', e.target.value)}
              className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 text-black ${
                errores.horaFin ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
              }`}
              disabled={loading}
            />
            {errores.horaFin && (
              <p className="text-red-600 text-sm mt-1">{errores.horaFin}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Clasificación *
            </label>
            <select
              value={clasificacion}
              onChange={(e) => handleChange('clasificacion', e.target.value)}
              className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 text-black cursor-pointer ${
                errores.clasificacion ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
              }`}
              disabled={loading}
            >
              <option value="" disabled hidden className='text-gray-500'>
    Selecciona una clasificación
  </option>
              {clasificaciones.map((cls) => (
                <option key={cls.value} value={cls.value}>
                  {cls.label}
                </option>
              ))}
            </select>
            {errores.clasificacion && (
              <p className="text-red-600 text-sm mt-1">{errores.clasificacion}</p>
            )}
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Comentarios *
            </label>
            <textarea
              value={comentario}
              onChange={(e) => handleChange('comentario', e.target.value)}
              placeholder="Describe cómo fue la visita (mínimo 10 caracteres)..."
              rows={4}
              className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 text-black resize-none ${
                errores.comentario ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
              }`}
              disabled={loading}
            />
            {errores.comentario && (
              <p className="text-red-600 text-sm mt-1">{errores.comentario}</p>
            )}
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 transition-colors cursor-pointer"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 cursor-pointer"
              disabled={loading}
            >
              {loading ? 'Completando...' : 'Completar Visita'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
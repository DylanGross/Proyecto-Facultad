'use client';
import React, { useState } from 'react';
import { Cliente } from '@/types/Cliente';
import ModalConfirmacion from '../ui/ModalConfirmacion';

interface ClienteInactivoConVendedor extends Cliente {
  vendedor?: {
    nombre: string;
    apellido: string;
  };
}

interface Props {
  cliente: ClienteInactivoConVendedor;
  camposDuplicados: {
    email: boolean;
    telefono: boolean;
  };
  onReactivar: (clienteId: number) => Promise<void>;
  onCerrar: () => void;
}

export default function ClienteInactivoModal({
  cliente,
  camposDuplicados,
  onReactivar,
  onCerrar,
}: Props) {
  const [cargando, setCargando] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  const handleReactivar = async () => {
    setCargando(true);
    try {
      await onReactivar(cliente.id);
      onCerrar();
    } catch (error) {
      console.error('Error al reactivar cliente:', error);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 relative">
        {/* Botón cerrar */}
        <button
          type="button"
          onClick={onCerrar}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold focus:outline-none"
          aria-label="Cerrar"
        >
          ×
        </button>

        {/* Título */}
        <h2 className="text-2xl font-bold text-gray-800 mb-1">
          Cliente Inactivo
        </h2>
        <p className="text-sm text-gray-500 mb-6">
          Este cliente fue eliminado anteriormente. Los campos en rojo coinciden con los datos que intentas registrar.
        </p>

        {/* Información del cliente en dos columnas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Columna 1 */}
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-500 font-medium mb-1">Nombre</p>
              <p className="text-base text-gray-800 font-medium">
                {cliente.nombre}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium mb-1">Apellido</p>
              <p className="text-base text-gray-800 font-medium">
                {cliente.apellido}
              </p>
            </div>
            <div className={camposDuplicados.email ? 'bg-red-50 p-2 rounded-lg border-2 border-red-300' : ''}>
              <p className={`text-xs font-medium mb-1 ${camposDuplicados.email ? 'text-red-600' : 'text-gray-500'}`}>
                Email {camposDuplicados.email && '(Duplicado)'}
              </p>
              <p className={`text-base font-medium ${camposDuplicados.email ? 'text-red-700' : 'text-gray-800'}`}>
                {cliente.email}
              </p>
            </div>
            <div className={camposDuplicados.telefono ? 'bg-red-50 p-2 rounded-lg border-2 border-red-300' : ''}>
              <p className={`text-xs font-medium mb-1 ${camposDuplicados.telefono ? 'text-red-600' : 'text-gray-500'}`}>
                Teléfono {camposDuplicados.telefono && '(Duplicado)'}
              </p>
              <p className={`text-base font-medium ${camposDuplicados.telefono ? 'text-red-700' : 'text-gray-800'}`}>
                {cliente.telefono}
              </p>
            </div>
          </div>

          {/* Columna 2 */}
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-500 font-medium mb-1">Comercio</p>
              <p className="text-base text-gray-800 font-medium">
                {cliente.nombreComercio}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium mb-1">Dirección</p>
              <p className="text-base text-gray-800">
                {cliente.direccion}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium mb-1">Ciudad</p>
              <p className="text-base text-gray-800">
                {cliente.ciudad}, {cliente.provincia}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium mb-1">Horario Laboral</p>
              <p className="text-base text-gray-800">
                {cliente.horarioLaboral}
              </p>
            </div>
            {cliente.vendedor && (
              <div>
                <p className="text-xs text-gray-500 font-medium mb-1">Vendedor</p>
                <p className="text-base text-gray-800">
                  {cliente.vendedor.nombre} {cliente.vendedor.apellido}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Advertencia */}
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                Al reactivar este cliente, volverá a estar disponible en la lista de clientes activos.
              </p>
            </div>
          </div>
        </div>

        {/* Botones de acción */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={onCerrar}
            className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => setMostrarConfirmacion(true)}
            disabled={cargando}
            className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {cargando ? 'Reactivando...' : 'Reactivar Cliente'}
          </button>
        </div>
      </div>

      {/* Modal de confirmación */}
      {mostrarConfirmacion && (
        <ModalConfirmacion
          titulo="¿Reactivar cliente?"
          mensaje={`¿Estás seguro de que deseas reactivar a ${cliente.nombre} ${cliente.apellido}?\n\nEste cliente volverá a estar disponible en la lista de clientes activos.`}
          textoConfirmar="Sí, reactivar"
          textoCancelar="Cancelar"
          tipo="confirmacion"
          onConfirmar={() => {
            setMostrarConfirmacion(false);
            handleReactivar();
          }}
          onCancelar={() => setMostrarConfirmacion(false)}
        />
      )}
    </div>
  );
}

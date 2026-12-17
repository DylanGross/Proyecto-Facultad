'use client';
import React from 'react';

interface VerComentarioModalProps {
  visita?: {
    id: number;
    clienteNombre: string;
    fecha: string;
    hora: string;
    comentario?: string;
    clasificacion?: string;
  };
  onClose: () => void;
}

export default function VerComentarioModal({ visita, onClose }: VerComentarioModalProps) {
  if (!visita) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 shadow-lg max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Comentario de Visita</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        <div className="mb-6">
          <p className="text-gray-600 mb-2">
            <strong>Cliente:</strong> {visita.clienteNombre}
          </p>
          <p className="text-gray-600 mb-2">
            <strong>Fecha:</strong> {visita.fecha}
          </p>
          <p className="text-gray-600 mb-2">
            <strong>Hora:</strong> {visita.hora}
          </p>
          {visita.clasificacion && (
            <p className="text-gray-600 mb-4">
              <strong>Clasificación:</strong> {visita.clasificacion}
            </p>
          )}
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Comentario
          </label>
          <div className="w-full border border-gray-300 rounded-md px-3 py-3 bg-gray-50 text-black min-h-[100px]">
            {visita.comentario && visita.comentario.trim() !== '' ? (
              <p className="whitespace-pre-wrap">{visita.comentario}</p>
            ) : (
              <p className="text-gray-500 italic">No se agregó ningún comentario</p>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="bg-gray-600 text-white cursor-pointer py-2 px-6 rounded-md hover:bg-gray-700 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
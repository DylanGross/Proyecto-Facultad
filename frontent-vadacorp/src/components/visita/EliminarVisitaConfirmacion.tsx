"use client";

import React from "react";

type VisitaInfo = {
  id: string;
  clienteNombre: string;
  fecha: string | Date;
};

function getFechaHora(fecha: string | Date) {
  if (!fecha) return { fecha: '', hora: '' };
  const d = typeof fecha === 'string' ? new Date(fecha) : fecha;
  if (isNaN(d.getTime())) return { fecha: String(fecha), hora: '' };
  return {
    fecha: d.toLocaleDateString(),
    hora: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
}

type Props = {
  open: boolean;
  visita?: VisitaInfo | null;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
};

function formatDate(input: string | Date) {
  try {
    const d = input instanceof Date ? input : new Date(input);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${dd}/${mm}/${yyyy} ${hh}:${mi}`;
  } catch {
    return String(input ?? "");
  }
}

export default function EliminarVisitaConfirmacion({
  open,
  visita,
  onClose,
  onConfirm,
}: Props) {
  if (!open) return null;
  const { fecha, hora } = getFechaHora(visita?.fecha ?? '');

  return (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/5 backdrop-blur-[2px]">
      <div className="relative w-full max-w-xs sm:max-w-md md:max-w-2xl bg-white rounded-2xl p-4 sm:p-8 shadow flex flex-col mx-auto justify-center">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold focus:outline-none cursor-pointer"
          aria-label="Cerrar"
        >
          ×
        </button>
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">¿Seguro que desea eliminar a esta visita?</h2>
        <hr className="w-full mb-8" />
        <div className="mb-8 text-lg font-medium text-gray-700 text-center">
          {visita && (
            <>
              <div>Cliente: {visita.clienteNombre}</div>
              <div>Fecha: {fecha}</div>
            </>
          )}
        </div>
        <div className="flex gap-8 justify-center w-full">
          <button className="bg-gray-100 text-gray-700 font-semibold px-8 py-3 rounded border hover:bg-gray-200 transition-colors cursor-pointer" onClick={onClose}>Cancelar</button>
          <button className="bg-red-500 text-white font-semibold px-8 py-3 rounded hover:bg-red-600 transition-colors cursor-pointer" onClick={async () => { if (!visita?.id) return; await onConfirm(visita.id); onClose(); }}>Eliminar</button>
        </div>
      </div>
    </div>
  );
}

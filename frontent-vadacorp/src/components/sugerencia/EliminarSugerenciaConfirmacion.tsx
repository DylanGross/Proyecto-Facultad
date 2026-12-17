import React from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function EliminarSugerenciaConfirmacion({ open, onClose, onConfirm }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/5 backdrop-blur-[2px] px-4">
      <div className="relative w-full max-w-xs sm:max-w-md md:max-w-lg bg-white rounded-2xl p-6 sm:p-8 shadow flex flex-col mx-auto justify-center">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold focus:outline-none cursor-pointer"
          aria-label="Cerrar"
        >
          ×
        </button>
        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 mb-4 sm:mb-6 text-center pr-8">¿Seguro que desea eliminar esta sugerencia?</h2>
        <hr className="w-full mb-6 sm:mb-8" />
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-8 justify-center w-full">
          <button 
            className="bg-gray-100 text-gray-700 font-semibold px-6 sm:px-8 py-2 sm:py-3 rounded border hover:bg-gray-200 transition-colors cursor-pointer w-full sm:w-auto" 
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            className="bg-red-500 text-white font-semibold px-6 sm:px-8 py-2 sm:py-3 rounded hover:bg-red-600 transition-colors cursor-pointer w-full sm:w-auto"
            onClick={onConfirm}
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}


import React from "react";

interface EliminarVendedorConfirmacionProps {
  nombre: string;
  apellido: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  error?: string;
}

const EliminarVendedorConfirmacion: React.FC<EliminarVendedorConfirmacionProps> = ({
  nombre,
  apellido,
  onConfirm,
  onCancel,
  loading = false,
  error,
}) => {
  return (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/5 backdrop-blur-[2px]">
      <div className="relative w-full max-w-xs sm:max-w-md md:max-w-2xl bg-white rounded-2xl p-4 sm:p-8 shadow flex flex-col mx-auto justify-center">
        <button
          type="button"
          onClick={onCancel}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold focus:outline-none cursor-pointer"
          aria-label="Cerrar"
        >
          ×
        </button>
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">¿Seguro que desea eliminar a este vendedor?</h2>
        <hr className="w-full mb-8" />
        <div className="mb-8 text-lg font-medium text-gray-700 text-center">{nombre} {apellido}</div>
        {error && <p className="text-red-500 mb-4 text-center">{error}</p>}
        <div className="flex gap-8 justify-center w-full">
          <button className="bg-gray-100 text-gray-700 font-semibold px-8 py-3 rounded border hover:bg-gray-200 transition-colors cursor-pointer" onClick={onCancel} disabled={loading}>Cancelar</button>
          <button className="bg-red-500 text-white font-semibold px-8 py-3 rounded hover:bg-red-600 transition-colors cursor-pointer" onClick={onConfirm} disabled={loading}>{loading ? "Eliminando..." : "Eliminar"}</button>
        </div>
      </div>
    </div>
  );
};

export default EliminarVendedorConfirmacion;

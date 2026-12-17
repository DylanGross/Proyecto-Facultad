'use client';

import { FaTimes } from 'react-icons/fa';
import VendedorMultiSelector from '../vendedor/VendedorMultiSelector';
import { capitalizarPrimeraLetra } from '@/utils/capitalize';
import type { Vendedor } from '../vendedor/VendedorMultiSelector';



interface ModalSugerenciaMultiProps {
  open: boolean;
  onClose: () => void;
  vendedores: Vendedor[];
  vendedoresSeleccionados: number[];
  todosSeleccionado: boolean;
  onVendedoresChange: (vendedores: number[]) => void;
  onTodosChange: (todos: boolean) => void;
  valueMensaje: string;
  onChangeMensaje: (mensaje: string) => void;
  onSubmit: () => void;
}

export default function ModalSugerenciaMulti({
  open,
  onClose,
  vendedores,
  vendedoresSeleccionados,
  todosSeleccionado,
  onVendedoresChange,
  onTodosChange,
  valueMensaje,
  onChangeMensaje,
  onSubmit
}: ModalSugerenciaMultiProps) {
  if (!open) return null;

  const handleSubmit = () => {
    console.log('📝 ModalSugerenciaMulti enviando:', {
      mensaje: valueMensaje,
      todosSeleccionado,
      vendedoresSeleccionados
    });
    
    onSubmit();
  };

  const canSubmit = valueMensaje.trim() && (todosSeleccionado || vendedoresSeleccionados.length > 0);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-4 sm:p-6 lg:p-8 w-full max-w-md sm:max-w-lg relative text-gray-700">
        <button
          className="absolute top-3 right-3 sm:top-4 sm:right-4 text-gray-400 hover:text-red-500 text-xl transition-colors cursor-pointer"
          onClick={onClose}
        >
          <FaTimes />
        </button>
        <h2 className="text-xl sm:text-2xl font-bold mb-4 pr-8">Nueva Sugerencia</h2>
        <hr className="mb-4 sm:mb-6 border-gray-200" />

        <div className="mb-4 sm:mb-6">
          <label className="block mb-2 text-sm sm:text-base font-semibold text-gray-700">Destinatarios</label>
          <VendedorMultiSelector
            vendedores={vendedores}
            vendedoresSeleccionados={vendedoresSeleccionados}
            todosSeleccionado={todosSeleccionado}
            onVendedoresChange={onVendedoresChange}
            onTodosChange={onTodosChange}
          />
        </div>

        <div className="mb-6">
          <label className="block mb-2 text-sm sm:text-base font-semibold text-gray-700">Mensaje de la sugerencia</label>
          <textarea
            className="w-full border border-gray-300 rounded-lg px-3 py-3 min-h-[100px] sm:min-h-[120px] focus:ring-2 focus:ring-gray-400 focus:border-gray-400 focus:outline-none resize-none text-sm sm:text-base"
            value={valueMensaje}
            onChange={(e) => onChangeMensaje(capitalizarPrimeraLetra(e.target.value))}
            placeholder="Escribe tu sugerencia aquí..."
          />
        </div>
        
        <div className="flex gap-3 justify-end">
          <button
            className="px-4 py-2 sm:px-6 sm:py-3 text-gray-600 hover:text-gray-800 transition-colors text-sm sm:text-base font-medium cursor-pointer"
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            className={`px-6 py-2 sm:px-8 sm:py-3 rounded-lg font-semibold text-sm sm:text-base transition-colors ${
              canSubmit
                ? 'bg-black hover:bg-gray-900 text-white cursor-pointer'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
            onClick={handleSubmit}
            disabled={!canSubmit}
          >
            Crear Sugerencia
          </button>
        </div>
      </div>
    </div>
  );
}
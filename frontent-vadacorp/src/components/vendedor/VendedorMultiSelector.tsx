'use client';

import { useState, useEffect, useRef } from 'react';
import { FaChevronDown, FaChevronUp } from 'react-icons/fa';

export interface Vendedor {
  id: number;
  nombre: string;
  apellido?: string;
}

interface VendedorMultiSelectorProps {
  vendedores: Vendedor[];
  vendedoresSeleccionados: number[];
  todosSeleccionado: boolean;
  onVendedoresChange: (vendedores: number[]) => void;
  onTodosChange: (todos: boolean) => void;
}

export default function VendedorMultiSelector({
  vendedores,
  vendedoresSeleccionados,
  todosSeleccionado,
  onVendedoresChange,
  onTodosChange
}: VendedorMultiSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpwards, setOpenUpwards] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleToggle = () => {
    if (!isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpwards(spaceBelow < 300);
    }
    setIsOpen(!isOpen);
  };

  // Cerrar dropdown cuando se hace clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleTodosClick = () => {
    if (!todosSeleccionado) {
      onTodosChange(true);
      onVendedoresChange([]);
    }
    setIsOpen(false);
  };

  const handleVendedorClick = (vendedorId: number) => {
    if (todosSeleccionado) {
      onTodosChange(false);
    }

    let nuevosSeleccionados: number[];
    
    if (vendedoresSeleccionados.includes(vendedorId)) {
      nuevosSeleccionados = vendedoresSeleccionados.filter(id => id !== vendedorId);
    } else {
      nuevosSeleccionados = [...vendedoresSeleccionados, vendedorId];
    }
    
    onVendedoresChange(nuevosSeleccionados);
    
    if (nuevosSeleccionados.length === 0) {
      onTodosChange(true);
    }
  };

  // Texto a mostrar en el selector
  const getDisplayText = () => {
    if (todosSeleccionado) {
      return 'Todos los vendedores';
    }
    
    if (vendedoresSeleccionados.length === 0) {
      return 'Seleccionar vendedores';
    }
    
    if (vendedoresSeleccionados.length === 1) {
      const vendedor = vendedores.find(v => v.id === vendedoresSeleccionados[0]);
      return vendedor ? vendedor.nombre : '1 vendedor seleccionado';
    }
    
    return `${vendedoresSeleccionados.length} vendedores seleccionados`;
  };

  return (
    <div className="relative" ref={containerRef}>
      {/* Botón principal del selector */}
      <button
        type="button"
        onClick={handleToggle}
        className="w-full border border-gray-300 cursor-pointer rounded-md px-2 py-1 md:px-3 md:py-2 text-left flex items-center justify-between bg-white hover:border-gray-400 transition-colors text-sm"
      >
        <span className={vendedoresSeleccionados.length === 0 && !todosSeleccionado ? 'text-gray-400' : 'text-gray-700'}>
          {getDisplayText()}
        </span>
        {isOpen ? <FaChevronUp /> : <FaChevronDown />}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div 
          ref={dropdownRef}
          className={`absolute left-0 right-0 bg-white border border-gray-300 rounded-lg shadow-xl z-50 max-h-64 overflow-y-auto ${
            openUpwards ? 'bottom-full mb-1' : 'top-full mt-1'
          }`}
        >
          
          {/* Opción "Todos" */}
          <div
            onClick={handleTodosClick}
            className={`p-3 sm:p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100 flex items-center gap-3 transition-colors ${
              todosSeleccionado ? 'bg-blue-50' : ''
            }`}
          >
            <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded border-2 flex items-center justify-center transition-colors ${
              todosSeleccionado 
                ? 'bg-blue-500 border-blue-500 text-white' 
                : 'border-gray-300 hover:border-gray-400'
            }`}>
              {todosSeleccionado && '✓'}
            </div>
            <div>
              <div className="font-medium text-gray-900 text-sm sm:text-base">Todos los vendedores</div>
              <div className="text-xs sm:text-sm text-gray-500"> ({vendedores.length})</div>
            </div>
          </div>

          {/* Lista de vendedores individuales */}
          {vendedores.map((vendedor) => {
            const isSelected = vendedoresSeleccionados.includes(vendedor.id);
            
            return (
              <div
                key={vendedor.id}
                onClick={() => handleVendedorClick(vendedor.id)}
                className={`p-3 sm:p-4 hover:bg-gray-50 cursor-pointer flex items-center gap-3 transition-colors ${
                  isSelected ? 'bg-green-50' : ''
                }`}
              >
                <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded border-2 flex items-center justify-center transition-colors ${
                  isSelected 
                    ? 'bg-green-500 border-green-500 text-white' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}>
                  {isSelected && '✓'}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900 text-sm sm:text-base">{vendedor.nombre}{vendedor.apellido ? ` ${vendedor.apellido}` : ''}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
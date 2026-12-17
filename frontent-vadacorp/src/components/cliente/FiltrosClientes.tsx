import React, { useState, useEffect } from "react";
import AutoCompleteInput from "@/components/ui/AutoCompleteInput";
import { useVendedor } from "@/hooks/vendedor/useVendedor";


type Filtros = {
    provincia: string;
    ciudad: string;
    horario: string;
    vendedorId?: number | number[];
    estado?: string; // 'activos' | 'inactivos' | 'todos'
};

interface FiltrosClientesProps {
    open: boolean;
    onConfirm: (filtros: Filtros) => void;
    onClose: () => void;
    initialProvincia?: string;
    initialCiudad?: string;
    initialHorario?: string;
    initialVendedorId?: number | number[];
    initialEstado?: string;
    isAdmin?: boolean;
}


export default function FiltrosClientes({ open, onConfirm, onClose, initialProvincia = '', initialCiudad = '', initialHorario = '', initialVendedorId, initialEstado = 'activos', isAdmin = false }: FiltrosClientesProps) {

    const [provincia, setProvincia] = useState(initialProvincia);
    const [ciudad, setCiudad] = useState(initialCiudad);
    const [horario, setHorario] = useState(initialHorario);
    const [estado, setEstado] = useState(initialEstado);
    const [vendedorIds, setVendedorIds] = useState<number[]>(
        Array.isArray(initialVendedorId) ? initialVendedorId : initialVendedorId ? [initialVendedorId] : []
    );
    
    const { vendedores: vendedoresData } = useVendedor();
    const vendedores = isAdmin 
        ? vendedoresData.map(v => ({ value: String(v.id), label: `${v.nombre} ${v.apellido}` }))
        : [];

    const [error, setError] = useState('');
    const [dropdownOpen, setDropdownOpen] = useState(false);

    // Sincroniza los valores cuando se abre el modal
    useEffect(() => {
        if (open) {
            setProvincia(initialProvincia);
            setCiudad(initialCiudad);
            setHorario(initialHorario);
            setEstado(initialEstado);
            setVendedorIds(
                Array.isArray(initialVendedorId) ? initialVendedorId : initialVendedorId ? [initialVendedorId] : []
            );
        }
    }, [open, initialProvincia, initialCiudad, initialHorario, initialEstado, initialVendedorId]);

    // Cerrar dropdown al hacer clic fuera
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (dropdownOpen && !target.closest('.vendedor-dropdown')) {
                setDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [dropdownOpen]);


    if (!open) return null;

    const limpiarFiltros = () => {

        setProvincia('');
        setCiudad('');
        setHorario('');
        setEstado('activos');
        setVendedorIds([]);
    };

    const todosSeleccionados = vendedorIds.length === vendedores.length && vendedores.length > 0;

    const toggleTodos = () => {
        if (todosSeleccionados) {
            setVendedorIds([]); // Si todos estan seleccionados, los deselecciona (vacía el array)
        } else {
            setVendedorIds(vendedores.map(v => Number(v.value))); // Si no todos estan seleccionados, selecciona todos
        }
    };

    const toggleVendedor = (id: number) => {
        setVendedorIds(prev => {
            if (prev.includes(id)) {
                return prev.filter(v => v !== id); //Si ya esta, lo saca
            } else {
                return [...prev, id]; //Si no esta, lo agrega
            }
        });
    };

    const getVendedorLabel = () => {
        if (vendedorIds.length === 0) return 'Seleccionar vendedores';
        if (todosSeleccionados) return 'Todos los vendedores';
        if (vendedorIds.length === 1) {
            const vendedor = vendedores.find(v => Number(v.value) === vendedorIds[0]);
            return vendedor?.label || 'Seleccionar vendedores';
        }
        return `${vendedorIds.length} vendedores seleccionados`;
    };









    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center backdrop-blur-[2px] px-4 pt-20 md:pt-20">
            <div className="relative flex w-full max-w-2xl max-h-[85vh] flex-col rounded-2xl bg-white shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}
>
                <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-neutral-900">Filtros</h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex justify-center items-center rounded-full h-10 w-10  p-3 cursor-pointer text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-500"
                        aria-label="Cerrar filtros"
                    >
                        <span className="text-3xl ">×</span>
                    </button>
                </div>

                <div className="px-6 py-6 overflow-y-auto">
                    <form
                        onSubmit={e => {
                            e.preventDefault();
                            onConfirm({ provincia, ciudad, horario, vendedorId: vendedorIds.length > 0 ? vendedorIds : undefined, estado });
                            onClose();
                        }}
                    >
                        <div className="grid gap-6 md:grid-cols-2">
                            {/* Provincia */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-neutral-700">Provincia</label>
                                <AutoCompleteInput
                                    value={provincia}
                                    onSelect={provincia => {
                                        setProvincia(provincia)
                                        // Si cambia la provincia, limpiar la ciudad
                                        if (ciudad) {
                                            setCiudad('');
                                        }
                                    }}
                                    placeholder="Seleccionar provincia"
                                    tipo="region"
                                />
                            </div>

                            {/* Ciudad */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-neutral-700">Ciudad</label>
                                <AutoCompleteInput
                                    value={ciudad}
                                    onSelect={ciudad => {
                                        setCiudad(ciudad)
                                    }}
                                    placeholder={provincia ? "Seleccionar ciudad" : "Primero seleccione provincia"}
                                    tipo="place"
                                    provinciaContext={provincia}
                                    disabled={!provincia || provincia.trim() === ""}
                                />
                            </div>

                            {/* Horario */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-neutral-700">Horario</label>
                                <select
                                    name="tipoHorario"
                                    value={horario}
                                    onChange={e => {
                                        setHorario(e.target.value)
                                    }}
                                    className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
                                >
                                        <option value="">Ambos</option>
                                        <option value="Normal">Normal</option>
                                        <option value="Corrido">Corrido</option>
                                </select>
                            </div>

                            {/* Estado */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-neutral-700">Estado</label>
                                <select
                                    name="estado"
                                    value={estado}
                                    onChange={e => {
                                        setEstado(e.target.value)
                                    }}
                                    className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
                                >
                                    <option value="activos">Solo activos</option>
                                    <option value="inactivos">Solo inactivos</option>
                                    <option value="todos">Todos</option>
                                </select>
                            </div>

                            {/* Vendedores */}
                            {isAdmin && (
                                <div className="flex flex-col gap-2 md:col-span-2">
                                    <label className="text-sm font-medium text-neutral-700">Vendedores</label>
                                    <div className="relative vendedor-dropdown">
                                        <button
                                            type="button"
                                            onClick={() => setDropdownOpen(!dropdownOpen)}
                                            className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400 text-left flex justify-between items-center"
                                        >
                                            <span className="truncate">{getVendedorLabel()}</span>
                                            <svg 
                                                className={`w-4 h-4 transition-transform shrink-0 ml-2 ${dropdownOpen ? 'rotate-180' : ''}`} 
                                                fill="none" 
                                                stroke="currentColor" 
                                                viewBox="0 0 24 24"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </button>
                                        
                                        {dropdownOpen && (
                                            <div className="absolute bottom-full left-0 mb-1 w-full bg-white border border-neutral-200 rounded-md shadow-lg z-50 max-h-48 overflow-y-auto">
                                                {/* Opción "Todos los vendedores" */}
                                                <label className="flex items-center px-3 py-2 hover:bg-neutral-100 cursor-pointer border-b border-neutral-200 transition-colors">
                                                    <input
                                                        type="checkbox"
                                                        checked={todosSeleccionados}
                                                        onChange={() => {
                                                            toggleTodos();
                                                        }}
                                                        className="mr-2 w-4 h-4 accent-blue-600"
                                                    />
                                                    <div>
                                                        <div className="text-sm font-medium text-neutral-900">Todos los vendedores</div>
                                                        <div className="text-xs text-neutral-500">({vendedores.length})</div>
                                                    </div>
                                                </label>
                                                
                                                {/* Lista de vendedores individuales */}
                                                {vendedores.map(vendedor => (
                                                    <label 
                                                        key={vendedor.value} 
                                                        className="flex items-center px-3 py-2 hover:bg-neutral-100 cursor-pointer transition-colors"
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={vendedorIds.includes(Number(vendedor.value))}
                                                            onChange={() => {
                                                                toggleVendedor(Number(vendedor.value));
                                                            }}
                                                            className="mr-2 w-4 h-4 accent-blue-600"
                                                        />
                                                        <span className="text-sm text-neutral-900">{vendedor.label}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-between border-t border-neutral-200 pt-4 mt-6">
                            <button 
                                type="button"
                                onClick={() => {
                                    limpiarFiltros();
                                    setError('');
                                    onConfirm({ provincia: '', ciudad: '', horario: '', vendedorId: undefined, estado: 'activos' });
                                }}
                                className="rounded-md bg-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500"
                            >
                                Limpiar
                            </button>
                            <button 
                                type="submit"
                                className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                            >
                                Aplicar Filtros
                            </button>
                        </div>
                        {error && <div className="text-red-600 text-sm mt-2">{error}</div>}
                    </form>
                </div>
            </div>
        </div>
    );
}
import React, { useState, useEffect } from "react";

type Filtros = {
    estado?: string; // 'activos' | 'inactivos'
};

interface FiltrosAdministradoresProps {
    open: boolean;
    onConfirm: (filtros: Filtros) => void;
    onClose: () => void;
    initialEstado?: string;
}

export default function FiltrosAdministradores({ 
    open, 
    onConfirm, 
    onClose, 
    initialEstado = 'activos' 
}: FiltrosAdministradoresProps) {
    const [estado, setEstado] = useState(initialEstado);

    // Sincroniza los valores cuando se abre el modal
    useEffect(() => {
        if (open) {
            setEstado(initialEstado);
        }
    }, [open, initialEstado]);

    if (!open) return null;

    const limpiarFiltros = () => {
        setEstado('activos');
    };

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center backdrop-blur-[2px] px-4 pt-20 md:pt-20" onClick={onClose}>
            <div 
                className="relative flex w-full max-w-md max-h-[85vh] flex-col rounded-2xl bg-white shadow-2xl overflow-hidden" 
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-neutral-900">Filtros</h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full p-2 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-500"
                        aria-label="Cerrar filtros"
                    >
                        <span className="text-2xl">×</span>
                    </button>
                </div>

                <div className="px-6 py-6 overflow-y-auto">
                    <form
                        onSubmit={e => {
                            e.preventDefault();
                            onConfirm({ estado });
                            onClose();
                        }}
                    >
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-neutral-700">Estado</label>
                            <select
                                name="estado"
                                value={estado}
                                onChange={e => {
                                    setEstado(e.target.value);
                                    onConfirm({ estado: e.target.value });
                                }}
                                className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
                            >
                                <option value="activos">Solo activos</option>
                                <option value="inactivos">Solo inactivos</option>
                            </select>
                        </div>

                        <div className="flex items-center justify-between border-t border-neutral-200 pt-4 mt-6">
                            <button 
                                type="button"
                                onClick={() => {
                                    limpiarFiltros();
                                    onConfirm({ estado: 'activos' });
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
                    </form>
                </div>
            </div>
        </div>
    );
}

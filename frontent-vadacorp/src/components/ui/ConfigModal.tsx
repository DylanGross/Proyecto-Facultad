'use client';
import React from 'react';
import { useConfigStore, MIN_ITEMS, MAX_ITEMS, STEP } from '@/stores/configStore';

interface Props {
    userId: number | undefined | null;
    onCerrar: () => void;
}

export default function ConfiguracionModal({ userId, onCerrar }: Props) {
    const { itemsPerPage, setItemsPerPage } = useConfigStore(userId);

    const incrementar = () => {
        if (itemsPerPage < MAX_ITEMS) {
            setItemsPerPage(itemsPerPage + STEP);
        }
    };

    const decrementar = () => {
        if (itemsPerPage > MIN_ITEMS) {
            setItemsPerPage(itemsPerPage - STEP);
        }
    };
    return (
        <>
            {/* Overlay para cerrar al hacer click fuera */}
            <div
                className="fixed inset-0 z-40"
                onClick={onCerrar}
            />
            
            {/* Modal en esquina superior derecha */}
            <div className="fixed top-5 right-0 z-50 bg-white shadow-lg rounded-xl w-60 py-4 px-3 flex flex-col gap-3">
                {/* Botón cerrar */}
                <button
                    type="button"
                    onClick={onCerrar}
                    className="absolute top-2 right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold focus:outline-none cursor-pointer"
                    aria-label="Cerrar"
                >
                    ×
                </button>
                
                {/* Título */}
                <h2 className="text-base font-bold text-gray-800 text-center pr-6">
                    Elementos por página
                </h2>
                
                <hr className="w-full" />
                
                {/* Controles +/- */}
                <div className="flex flex-row items-center justify-center gap-3 w-full">
                    <button
                        onClick={decrementar}
                        disabled={itemsPerPage <= MIN_ITEMS}
                        className={`w-9 h-9 rounded-lg text-lg font-bold transition shadow-lg ${
                            itemsPerPage <= MIN_ITEMS
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : 'bg-red-600 hover:bg-red-700 text-white cursor-pointer'
                        }`}
                    >
                        −
                    </button>

                    <span className="text-2xl font-bold text-neutral-800 min-w-[40px] text-center">
                        {itemsPerPage}
                    </span>

                    <button
                        onClick={incrementar}
                        disabled={itemsPerPage >= MAX_ITEMS}
                        className={`w-9 h-9 rounded-lg text-lg font-bold transition shadow-lg ${
                            itemsPerPage >= MAX_ITEMS
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : 'bg-neutral-800 hover:bg-neutral-900 text-white cursor-pointer'
                        }`}
                    >
                        +
                    </button>
                </div>
            </div>
        </>
    );
}
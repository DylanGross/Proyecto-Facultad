"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type KeyboardEvent } from "react";

import type { Cliente } from "@/types/Cliente";



type ClientMultiSelectorProps = {
    clientes: Cliente[];
    selectedClienteId?: number | null;
    onSelect: (cliente: Cliente | null) => void;
};

const normalizeText = (value?: string | null) =>
    (value ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

const hasNormalizedMatch = (haystack?: string | null, needle?: string | null) =>
    normalizeText(haystack).includes(normalizeText(needle));

const MAX_SUGGESTIONS = 8;




export default function ClientMultiSelector({ clientes, selectedClienteId, onSelect }: ClientMultiSelectorProps) {
    const [showClienteSuggestions, setShowClienteSuggestions] = useState(false);
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (!selectedClienteId) {
            setSearch('');
            return;
        }
        const cliente = clientes.find((c) => c.id === selectedClienteId);
        if (cliente) {
            setSearch(`${cliente.nombre ?? ''} ${cliente.apellido ?? ''}`.trim());
        }
    }, [selectedClienteId, clientes]);



    const clienteMatches = useMemo(() => {
        const needle = normalizeText(search);
        const list = needle
            ? clientes.filter((cliente) => {
                const fullName = `${cliente.nombre ?? ""} ${cliente.apellido ?? ""}`;
                return (
                    hasNormalizedMatch(fullName, search) ||
                    hasNormalizedMatch(cliente.nombreComercio, search)
                );
            })
            : clientes;

        return list.slice(0, MAX_SUGGESTIONS);
    }, [clientes, search]);


    const handleClienteSelect = (cliente: Cliente) => {
        const fullName = `${cliente.nombre ?? ""} ${cliente.apellido ?? ""}`.trim();
        setSearch(fullName);
        onSelect(cliente);
        setShowClienteSuggestions(false);
    };

    const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setSearch(value);
        setShowClienteSuggestions(Boolean(normalizeText(value)));
        if (!value) onSelect(null);
    };

    const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter") event.preventDefault();
    };

    return (
        <div className="flex flex-col gap-2">
            <div className="relative">
                <input
                    type="text"
                    placeholder="Cliente"
                    value={search}
                    onChange={(e) => handleInputChange(e)}
                    onKeyDown={handleInputKeyDown}
                    onFocus={() => {
                        setShowClienteSuggestions(clienteMatches.length > 0);
                    }}
                    onBlur={() => {
                        setTimeout(() => setShowClienteSuggestions(false), 120);
                    }}
                    className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
                    autoComplete="off"
                />
                {showClienteSuggestions && (
                    <div className="absolute left-0 right-0 z-50 mt-1 max-h-60 overflow-auto rounded-md border border-neutral-200 bg-white shadow-lg">
                        {clienteMatches.length > 0 ? (
                            clienteMatches.map((cliente) => {
                                const fullName =
                                    `${cliente.nombre ?? ""} ${cliente.apellido ?? ""}`.trim() || "Cliente sin nombre";
                                return (
                                    <button
                                        type="button"
                                        key={cliente.id ?? fullName}
                                        className="w-full px-3 py-2 text-left text-sm text-neutral-800 transition-colors hover:bg-neutral-100 cursor-pointer"
                                        onMouseDown={(event) => event.preventDefault()}
                                        onClick={() => handleClienteSelect(cliente)}
                                    >
                                        <div className="font-medium text-neutral-900">{fullName}</div>
                                        {cliente.nombreComercio && (
                                            <div className="text-xs text-neutral-500">{cliente.nombreComercio}</div>
                                        )}
                                    </button>
                                );
                            })
                        ) : (
                            <div className="px-3 py-2 text-sm text-neutral-500">Sin resultados</div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )

}

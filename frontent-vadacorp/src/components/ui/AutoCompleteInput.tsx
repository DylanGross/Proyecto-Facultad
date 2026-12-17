import React, { useState } from "react";


// [DEMO TEMPORAL] No consumir tokens del entorno durante la presentación demo.
const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_DEMO_MODE === 'false'
    ? process.env.NEXT_PUBLIC_MAPBOX_TOKEN
    : undefined;

type Props = {
    value: string;
    onSelect: (value: string) => void;
    placeholder?: string;
    tipo?: "region" | "place";
    hasError?: boolean;
    provinciaContext?: string; // NUEVO: para filtrar ciudades por provincia
    disabled?: boolean; // NUEVO: para deshabilitar el campo
};

export default function AutoCompleteInput({
    value,
    onSelect,
    placeholder,
    tipo = "region",
    hasError = false,
    provinciaContext = "", // NUEVO
    disabled = false, // NUEVO
}: Props) {
    const [input, setInput] = useState<string>(value);
    const [suggestions, setSuggestions] = useState<{ id: string; text: string }[]>([]);
    const debounceTimerRef = React.useRef<NodeJS.Timeout | null>(null); // Timer para debouncing

    // Sincroniza el input con el value externo
    React.useEffect(() => {
        setInput(value);
    }, [value]);

    // Cleanup: Cancelar timer pendiente cuando el componente se desmonta
    React.useEffect(() => {
        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, []);

    // Limpia el texto eliminando 'Provincia de ' o 'Provincia '
    function limpiarProvincia(text: string) {
        return text.replace(/^Provincia de /i, '').replace(/^Provincia /i, '');
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setInput(val); // Actualiza UI inmediatamente
        
        // Cancelar el timer anterior si existe (el usuario sigue escribiendo)
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }
        
        // Si el campo está vacío, limpiar inmediatamente sin esperar
        if (val === "") {
            setSuggestions([]);
            onSelect(""); 
            return;
        }

        if (!MAPBOX_TOKEN) {
            // [DEMO TEMPORAL] Sugerencias locales para no depender de Mapbox durante la demo.
            const opciones = tipo === "region"
                ? ["Santa Fe", "Entre Ríos", "Buenos Aires"]
                : ["Rosario", "Funes", "Santa Fe", "Paraná"];
            const filtradas = opciones.filter((opcion) =>
                opcion.toLowerCase().includes(val.toLowerCase())
            );
            setSuggestions(filtradas.map((text, index) => ({ id: `demo-${index}`, text })));
            return;
        }
        
        // DEBOUNCING: Esperar 300ms antes de hacer el fetch
        // Si el usuario sigue escribiendo, este timer se cancela y reinicia
        debounceTimerRef.current = setTimeout(async () => {
            // MODIFICADO: Siempre buscar solo con el valor, SIN contexto de provincia en el query
            // Esto permite obtener más resultados rápidamente desde la primera letra
            // El filtrado por provincia se hace del lado del cliente (abajo)
            const endpoint = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(val)}.json?access_token=${MAPBOX_TOKEN}&types=${tipo}&country=ar&language=es&limit=10`;
            const res = await fetch(endpoint);
            const data = await res.json();
            
            let features = data.features || [];
            
            // FILTRADO DEL LADO DEL CLIENTE: Si es "place" y hay provinciaContext, filtrar por provincia
            if (tipo === "place" && provinciaContext && provinciaContext.trim() !== "") {
                features = features.filter((f: { context?: { text?: string }[] }) => {
                    // El context de Mapbox contiene información jerárquica: [place, region, country]
                    // Buscamos en el array context si algún elemento contiene la provincia
                    const context = f.context || [];
                    const provinciaNormalizada = provinciaContext.toLowerCase().trim();
                    
                    return context.some((ctx: { text?: string }) => {
                        const ctxText = limpiarProvincia(ctx.text || '').toLowerCase().trim();
                        return ctxText === provinciaNormalizada || ctxText.includes(provinciaNormalizada);
                    });
                });
            }
            
            setSuggestions(features.map((f: { id: string; text: string }) => ({ id: f.id, text: limpiarProvincia(f.text) })));
        }, 300); // Espera 300ms después de que el usuario deje de escribir
    };

    const handleSelect = (feature: { id: string; text: string }) => {
        setInput(feature.text);
        setSuggestions([]);
        onSelect(feature.text);
    };
    return (
            <div>

            <input
                value={input}
                onChange={handleChange}
                placeholder={placeholder}
                disabled={disabled}
                className={`w-full border-b focus:outline-none px-1 py-2 bg-transparent text-black ${
                    hasError ? 'border-red-500' : 'border-gray-400 focus:border-black'
                } ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-100' : ''}`}
            />
            {suggestions.length > 0 && (
                <ul className="absolute max-w-[220px] z-10 bg-white border w-full shadow">
                    {suggestions.map((s) => (
                        <li
                            key={s.id}
                            className="px-2 py-1 w-full hover:bg-gray-100 cursor-pointer text-black"
                            onClick={() => handleSelect(s)}
                        >
                            {s.text}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}


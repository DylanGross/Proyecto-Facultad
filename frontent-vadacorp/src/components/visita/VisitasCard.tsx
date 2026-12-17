"use client";

import { FaCheckCircle, FaComment } from "react-icons/fa";

export type AdminVisitaCardData = {
  id: string | number;
  clienteNombre: string;
  clienteNombreComercio?: string;
  vendedorNombre?: string;
  clasificacion?: string;
  fecha?: string;
  hora?: string;
  estado?: boolean;
  direccion?: string;
  comentario?: string;
};

type VisitasCardProps = {
  visita: AdminVisitaCardData;
  selected?: boolean;
  onSelect?: (visita: AdminVisitaCardData | null) => void;
  onCompleteVisita?: (visitaId: string | number) => void;
  onVerComentario?: (visita: AdminVisitaCardData) => void;
};

const clasificacionColors: Record<string, string> = {
  'En proceso': 'text-zinc-500',
  Fallida: 'text-red-600',
  Concretada: 'text-black',
  Cotizado: 'text-blue-500',
  Compro: 'text-green-600',
  'Compró': 'text-green-600',
};

const formatFecha = (value?: string) => {
  const raw = value?.trim() ?? "";
  if (!raw) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [year, month, day] = raw.split("-");
    return `${day}/${month}/${year}`;
  }
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(raw)) {
    return raw;
  }
  return raw;
};

export default function VisitasCard({
  visita,
  selected = false,
  onSelect,
  onCompleteVisita,
  onVerComentario,
}: VisitasCardProps) {
  const isCompleted = visita.estado === true;
  const formattedFecha = formatFecha(visita.fecha);
  const clasificacionClass = clasificacionColors[visita.clasificacion || ""] || "";

  const canSelect = typeof onSelect === "function";
  const cardClasses = [
    "rounded-lg border p-4 mb-3 shadow-md transition-all duration-200",
    selected ? "border-purple-400 bg-purple-50" : "border-gray-200 bg-white hover:bg-gray-50",
    canSelect ? "cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={cardClasses}
      role={canSelect ? "button" : undefined}
      tabIndex={canSelect ? 0 : undefined}
      onClick={() => {
        if (!canSelect) return;
        onSelect(selected ? null : visita);
      }}
      onKeyDown={(event) => {
        if (!canSelect) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(selected ? null : visita);
        }
      }}
    >
      <div className="flex flex-wrap justify-between gap-4 sm:flex-nowrap">
        <div className="min-w-[180px] flex-1">
          <div className={`font-semibold text-base ${selected ? "text-purple-900" : "text-gray-800"}`}>
            {visita.clienteNombre}
          </div>

          {visita.clienteNombreComercio && (
            <div className={`text-sm font-semibold ${selected ? "text-purple-700" : "text-gray-600"}`}>
              {visita.clienteNombreComercio}
            </div>
          )}

          {visita.vendedorNombre && (
            <div className={`text-sm ${selected ? "text-purple-600" : "text-gray-500"}`}>
              Vendedor: <span className="font-medium">{visita.vendedorNombre}</span>
            </div>
          )}
        </div>

        <div className="flex min-w-[110px] flex-col items-end gap-1 text-right">
          <span
            className={`px-2 py-1 text-xs font-semibold rounded ${
              isCompleted ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
            }`}
          >
            {isCompleted ? "Realizada" : "Pendiente"}
          </span>

          {formattedFecha && (
            <span className={`text-xs font-semibold ${selected ? "text-purple-700" : "text-gray-500"}`}>
              {formattedFecha}
            </span>
          )}

          {visita.hora && (
            <span className={`text-xs font-semibold ${selected ? "text-purple-700" : "text-gray-600"}`}>
              {visita.hora}
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-2">
        {visita.clasificacion && (
          <span className={`text-sm font-semibold ${clasificacionClass}`}>{visita.clasificacion}</span>
        )}

        {visita.direccion && (
          <div className={`text-xs ${selected ? "text-purple-700" : "text-gray-500"}`}>{visita.direccion}</div>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-2">
          {!isCompleted && onCompleteVisita && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onCompleteVisita(visita.id);
              }}
              className="flex items-center gap-1 rounded border border-green-200 bg-green-50 px-2 py-1 text-xs text-green-600 transition-all hover:bg-green-100 hover:text-green-800"
              title="Completar visita"
            >
              <FaCheckCircle className="text-sm" /> Completar
            </button>
          )}

          {visita.comentario && visita.comentario.trim() !== "" ? (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onVerComentario?.(visita);
              }}
              className="flex items-center gap-1 rounded border border-blue-200 bg-blue-50 px-2 py-1 text-xs text-blue-600 transition-all hover:bg-blue-100 hover:text-blue-800"
              title="Ver comentario"
            >
              <FaComment className="text-sm" /> Ver comentario
            </button>
          ) : (
            <span className="flex h-[26px] items-center text-xs italic text-gray-400">Sin comentario</span>
          )}
        </div>
      </div>
    </div>
  );
}






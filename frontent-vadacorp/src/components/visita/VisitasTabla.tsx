"use client";

import { FaCheckCircle, FaComment } from "react-icons/fa";

type Column = { key: string; label: string };
type Row = {
  id: number;
  estado?: boolean | null;
  comentario?: string | null;
  clasificacion?: string | null;
  [key: string]: unknown;
};

type Props = {
  columns: Column[];
  data: Row[];
  onSelect?: (row: Row | null) => void;
  selectedId?: number;
  onCompleteVisita?: (visitaId: number) => Promise<void>;
  onVerComentario?: (row: Row) => void;
};

const formatFecha = (fechaValue: unknown) => {
  if (!fechaValue) return "";
  if (fechaValue instanceof Date) {
    const day = String(fechaValue.getDate()).padStart(2, "0");
    const month = String(fechaValue.getMonth() + 1).padStart(2, "0");
    const year = fechaValue.getFullYear();
    return `${day}/${month}/${year}`;
  }
  if (typeof fechaValue !== "string") return "";
  const trimmed = fechaValue.trim();
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) return trimmed;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [year, month, day] = trimmed.split("-");
    return `${day}/${month}/${year}`;
  }
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    const day = String(parsed.getDate()).padStart(2, "0");
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const year = parsed.getFullYear();
    return `${day}/${month}/${year}`;
  }
  return trimmed;
};

const clasificacionColors: Record<string, string> = {
  "En proceso": "text-zinc-500",
  "Fallida": "text-red-600",
  "Concretada": "text-black",
  "Cotizado": "text-blue-500",
  "Compro": "text-green-600",
  "Compró": "text-green-600",
};

export default function VisitasTabla({
  columns,
  data,
  onSelect,
  selectedId,
  onCompleteVisita,
  onVerComentario,
}: Props) {
  const isSelected = (rowId: number | undefined) => {
    if (rowId === undefined || selectedId === undefined) return false;
    return String(rowId) === String(selectedId);
  };

  return (
    <table className="min-w-full bg-white">
      <thead className="bg-neutral-800 text-white">
        <tr>
          {columns.map((c) => (
            <th key={c.key} className="px-4 py-2 text-left text-sm font-semibold">
              {c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row) => {
          const selected = isSelected(row.id);
          const isCompleted = row.estado === true;

          const rowClasses = [
            "border-b border-gray-100 transition-all duration-200",
            "cursor-pointer",
            selected ? "bg-gray-100 shadow-sm" : "bg-white hover:bg-gray-50",
          ].join(" ");

          return (
            <tr
              key={row.id}
              role="button"
              tabIndex={0}
              onClick={() => {
                if (selected) {
                  onSelect?.(null);
                } else {
                  onSelect?.(row);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  if (selected) {
                    onSelect?.(null);
                  } else {
                    onSelect?.(row);
                  }
                }
              }}
              className={rowClasses}
            >
              {columns.map((c) => {
                const cellValue = row[c.key];

                return (
                  <td
                    key={c.key}
                    className={`px-4 py-3 text-sm align-middle ${
                      selected ? "text-gray-800 font-medium" : "text-gray-900"
                    }`}
                  >
                    {c.key === "fecha" ? (
                      formatFecha(cellValue)
                    ) : c.key === "hora" ? (
                      typeof cellValue === "string" ? cellValue : ""
                    ) : c.key === "estado" ? (
                      <div className="relative">
                        <span className={isCompleted ? "text-green-600 font-semibold" : "text-gray-900"}>
                          {row.estado ? "Realizada" : "Pendiente"}
                        </span>
                        {selected && !isCompleted && onCompleteVisita && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onCompleteVisita(row.id);
                            }}
                            className="absolute right-0 top-1/2 -translate-y-1/2 text-green-600 hover:text-green-800 transition-all duration-200 hover:scale-110"
                            title="Completar visita"
                          >
                            <FaCheckCircle className="text-lg drop-shadow-sm" />
                          </button>
                        )}
                      </div>
                    ) : c.key === "comentario" ? (
                      <div className="flex justify-center">
                        {typeof row.comentario === "string" && row.comentario.trim() !== "" ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onVerComentario?.(row);
                            }}
                            className="bg-blue-500 cursor-pointer text-white px-3 py-1 rounded-md text-xs hover:bg-blue-600 transition-colors flex items-center gap-1"
                            title="Ver comentario"
                          >
                            <FaComment className="text-xs" />
                            Ver
                          </button>
                        ) : (
                          <span className="text-gray-400 text-xs italic">Sin comentario</span>
                        )}
                      </div>
                    ) : c.key === "clasificacion" ? (
                      <span className={clasificacionColors[(cellValue as string) || "En proceso"] ?? ""}>
                        {(cellValue as string) || "En proceso"}
                      </span>
                    ) : c.key === "clienteNombreComercio" ? (
                      typeof cellValue === "string" && cellValue.trim()
                        ? cellValue
                        : "Sin comercio"
                    ) : typeof cellValue === "string" || typeof cellValue === "number" ? (
                      cellValue
                    ) : (
                      ""
                    )}
                  </td>
                );
              })}
            </tr>
          );
        })}

        {data.length === 0 && (
          <tr>
            <td className="px-4 py-8 text-center text-sm text-gray-500" colSpan={columns.length}>
              No hay visitas para mostrar.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}



import { FaCheckCircle, FaComment } from "react-icons/fa";

type VisitaCardProps = {
	visita: {
		id: number;
		clienteNombre: string;
		clienteNombreComercio?: string;
		clasificacion?: string;
		fecha: string;
		hora?: string;
		estado?: boolean;
		direccion?: string;
		comentario?: string;
	};
	selected?: boolean;
	onSelect?: (row: { id: number; [key: string]: unknown } | null) => void;
	onCompleteVisita?: (visitaId: number) => void;
	onVerComentario?: (row: { id: string | number; comentario?: string; [key: string]: unknown }) => void;
};

// Colores de clasificación igual que en VisitasTabla
const clasificacionColors: Record<string, string> = {
	"En proceso": "text-zinc-500",
	"Fallida": "text-red-600",
	"Concretada": "text-black",
	"Cotizado": "text-blue-500",
	"Compró": "text-green-600",
};

export default function VisitaCard({
	visita,
	selected,
	onSelect,
	onCompleteVisita,
	onVerComentario,
}: VisitaCardProps) {
	const isCompleted = visita.estado === true;

		// Determinar la clase de color para la clasificación
		const clasificacionClass = clasificacionColors[visita.clasificacion || ""] || "";

		return (
			<div
				className={`rounded-lg shadow-md border p-4 mb-3 transition-all duration-200 ${selected
						? "bg-gray-300 text-white"
						: "border-gray-200 bg-white hover:bg-gray-50"
					}`}
				role="button"
				tabIndex={0}
				onClick={() => onSelect?.(selected ? null : visita)}
				onKeyDown={(e) => {
					if (e.key === "Enter" || e.key === " ") onSelect?.(visita);
				}}
			>
			{/* === ENCABEZADO: nombre + comercio + estado === */}
			<div className="flex justify-between items-start">
				{/* Nombre y comercio */}
				<div>
					<div className="font-semibold text-base text-gray-800">
						{visita.clienteNombre}
					</div>
					{visita.clienteNombreComercio && (
						<div className="text-lg text-gray-600 font-semibold">
							{visita.clienteNombreComercio}
						</div>
					)}
				</div>

				{/* Estado, fecha y hora */}
				<div className="flex flex-col items-end min-w-[90px]">
					<span
						className={`px-2 py-1 rounded text-xs font-semibold mb-1 ${isCompleted
								? "bg-green-100 text-green-700"
								: "bg-yellow-100 text-yellow-700"
							}`}
					>
						{isCompleted ? "Realizada" : "Pendiente"}
					</span>

					{visita.fecha && (
						<span className="text-xs text-gray-500 font-semibold">
							{visita.fecha}
						</span>
					)}

					{visita.hora && (
						<span className="text-xs text-gray-600 font-semibold mt-0.5">
							{visita.hora}
						</span>
					)}
				</div>
			</div>

			{/* === CONTENIDO === */}
					<div className="flex flex-col gap-2 mt-2">
						<span className={`text-sm font-semibold ${clasificacionClass}`}>
							{visita.clasificacion ?? 'En proceso'}
						</span>

				{visita.direccion && (
					<div className="text-xs text-gray-500">{visita.direccion}</div>
				)}

				<div className="flex items-center gap-2 mt-2">
					{!isCompleted && onCompleteVisita && (
						<button
							onClick={(e) => {
								e.stopPropagation();
								onCompleteVisita(visita.id);
							}}
							className="flex items-center gap-1 text-green-600 hover:text-green-800 text-xs px-2 py-1 rounded border border-green-200 bg-green-50 hover:bg-green-100 transition-all"
							title="Completar visita"
						>
							<FaCheckCircle className="text-sm" /> Completar
						</button>
					)}

					{visita.comentario && visita.comentario.trim() !== "" ? (
						<button
							onClick={(e) => {
								e.stopPropagation();
								onVerComentario?.(visita);
							}}
							className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs px-2 py-1 rounded border border-blue-200 bg-blue-50 hover:bg-blue-100 transition-all"
							title="Ver comentario"
						>
							<FaComment className="text-sm" /> Ver comentario
						</button>
					) : (
						<span className="text-gray-400 text-xs italic flex items-center h-[26px]">
							Sin comentario
						</span>
					)}
				</div>



			</div>
		</div>
	);
}

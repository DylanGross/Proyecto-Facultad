
import React from "react";

interface Props {
	nombre: string;
	apellido: string;
	onConfirm: () => void;
	onCancel: () => void;
	mensajeAdvertencia?: string;
}

export default function EliminarClienteConfirmacion({ nombre, apellido, onConfirm, onCancel, mensajeAdvertencia }: Props) {
	return (
	<div className="fixed inset-0 z-50 bg-white/5 backdrop-blur-[2px] overflow-y-auto">
		<div className="min-h-screen flex items-center justify-center p-4">
			<div className="relative w-full max-w-xs sm:max-w-md md:max-w-2xl bg-white rounded-2xl p-4 sm:p-8 shadow my-8">
				<button
					type="button"
					onClick={onCancel}
					className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold focus:outline-none cursor-pointer z-10"
					aria-label="Cerrar"
				>
					×
				</button>
				<h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6 text-center pr-8">¿Seguro que desea eliminar a este cliente?</h2>
				<hr className="w-full mb-6 sm:mb-8" />
				<div className="mb-6 sm:mb-8 text-base sm:text-lg font-medium text-gray-700 text-center">{nombre} {apellido}</div>
				{mensajeAdvertencia && (
					<div className="mb-6 bg-yellow-50 border border-yellow-300 rounded-lg p-4">
						<p className="text-yellow-800 text-sm sm:text-base text-center font-medium">
							⚠️ {mensajeAdvertencia}
						</p>
					</div>
				)}
				<div className="flex flex-col sm:flex-row gap-4 sm:gap-8 justify-center w-full">
					<button className="bg-gray-100 text-gray-700 font-semibold px-8 py-3 rounded border hover:bg-gray-200 transition-colors cursor-pointer order-2 sm:order-1" onClick={onCancel}>Cancelar</button>
					<button className="bg-red-500 text-white font-semibold px-8 py-3 rounded hover:bg-red-600 transition-colors cursor-pointer order-1 sm:order-2" onClick={onConfirm}>Eliminar</button>
				</div>
			</div>
		</div>
		</div>
	);
}

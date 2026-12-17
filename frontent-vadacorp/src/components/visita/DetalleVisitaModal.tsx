'use client';

import { Visita } from '@/types/Visita';
import { FaRegCalendarAlt, FaClock, FaMapMarkerAlt, FaCommentAlt, FaCheckCircle, FaEdit, FaTrash, FaTimes, FaUser, FaStore } from 'react-icons/fa';

interface DetalleVisitaModalProps {
    visita: Visita;
    onClose: () => void;
    onEditar?: () => void;
    onEliminar?: () => void;
    onCompletar?: () => void;
}

// Colores de clasificación igual que en VisitaCard
const clasificacionColors: Record<string, string> = {
    "En proceso": "text-zinc-500",
    "Fallida": "text-red-600",
    "Concretada": "text-black",
    "Cotizado": "text-blue-500",
    "Compró": "text-green-600",
};

export default function DetalleVisitaModal({ visita, onClose, onEditar, onEliminar, onCompletar }: DetalleVisitaModalProps) {
    const formatearFecha = (fecha: string) => {
        // Parsear la fecha sin usar new Date() directamente para evitar problemas de zona horaria
        const [year, month, day] = fecha.split('-').map(Number);
        return `${day.toString().padStart(2, '0')}/${month.toString().padStart(2, '0')}/${year}`;
    };

    const formatearHora = (hora: string) => {
        const [h, m] = hora.split(':');
        return `${h}:${m}`;
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className={`${visita.estado ? 'bg-green-600' : 'bg-blue-600'} text-white p-6 rounded-t-xl relative`}>
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-white hover:bg-white/20 p-2 rounded-full transition-colors"
                    >
                        <FaTimes className="text-xl" />
                    </button>
                    <h2 className="text-2xl font-bold mb-2">Detalles de la Visita</h2>
                    <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${visita.estado ? 'bg-green-800' : 'bg-blue-800'}`}>
                        {visita.estado ? 'Completada' : 'Pendiente'}
                    </div>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6">
                    {/* Cliente */}
                    <div className="bg-gray-100 p-4 rounded-lg shadow-md">
                        <div className="flex items-start gap-3">
                            <FaStore className="text-xl text-blue-600 mt-1 shrink-0" />
                            <div className="flex-1">
                                <p className="text-sm text-gray-600 mb-1">Cliente</p>
                                <p className="text-xl font-semibold text-gray-900">
                                    {visita.cliente?.nombreComercio || visita.cliente?.nombre || 'Sin nombre'}
                                </p>
                                {visita.cliente?.nombre && visita.cliente?.nombreComercio && (
                                    <p className="text-sm text-gray-600 mt-1 flex items-center gap-2">
                                        <FaUser className="text-gray-500" />
                                        {visita.cliente.nombre}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Fecha y Hora */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gray-100 p-4 rounded-lg shadow-md flex items-start gap-3">
                            <FaRegCalendarAlt className="text-xl text-blue-600 mt-1 shrink-0" />
                            <div>
                                <p className="text-sm text-gray-600">Fecha</p>
                                <p className="text-lg font-medium text-gray-900">
                                    {formatearFecha(visita.fecha)}
                                </p>
                            </div>
                        </div>
                        <div className="bg-gray-100 p-4 rounded-lg shadow-md flex items-start gap-3">
                            <FaClock className="text-xl text-blue-600 mt-1 shrink-0" />
                            <div>
                                <p className="text-sm text-gray-600">Hora</p>
                                <p className="text-lg font-medium text-gray-900">
                                    {visita.hora ? formatearHora(visita.hora) : 'No especificada'}
                                    {visita.horaFin && ` - ${formatearHora(visita.horaFin)}`}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Dirección */}
                    {visita.direccion && (
                        <div className="bg-gray-100 p-4 rounded-lg shadow-md flex items-start gap-3">
                            <FaMapMarkerAlt className="text-xl text-red-600 mt-1 shrink-0" />
                            <div className="flex-1">
                                <p className="text-sm text-gray-600 mb-1">Dirección</p>
                                <p className="text-base text-gray-900">{visita.direccion}</p>
                            </div>
                        </div>
                    )}

                    {/* Clasificación (solo si está completada) */}
                    {visita.estado && visita.clasificacion && (
                        <div className="bg-gray-100 p-4 rounded-lg shadow-md">
                            <p className="text-sm text-gray-600 mb-1">Clasificación</p>
                            <p className={`text-lg font-semibold ${clasificacionColors[visita.clasificacion] || 'text-gray-900'}`}>
                                {visita.clasificacion}
                            </p>
                        </div>
                    )}

                    {/* Comentario */}
                    {visita.comentario && (
                        <div className="bg-gray-100 p-4 rounded-lg shadow-md flex items-start gap-3">
                            <FaCommentAlt className="text-xl text-blue-600 mt-1 shrink-0" />
                            <div className="flex-1">
                                <p className="text-sm text-gray-600 mb-1">Comentario</p>
                                <p className="text-base text-gray-900 whitespace-pre-wrap">{visita.comentario}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer con botones de acción */}
                {!visita.estado && (
                    <div className="p-6 bg-gray-50 rounded-b-xl border-t border-gray-200">
                        {/* Advertencia si el cliente está inactivo */}
                        {visita.cliente?.activo === false && (
                            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                                <p className="text-sm text-yellow-800 font-medium">
                                    ⚠️ Este cliente está inactivo. Solo puedes eliminar la visita.
                                </p>
                            </div>
                        )}
                        
                        <div className="flex flex-wrap gap-3 justify-end">
                            {onCompletar && visita.cliente?.activo !== false && (
                                <button
                                    onClick={onCompletar}
                                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors font-medium"
                                >
                                    <FaCheckCircle />
                                    <span>Completar</span>
                                </button>
                            )}
                            {onEditar && visita.cliente?.activo !== false && (
                                <button
                                    onClick={onEditar}
                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors font-medium"
                                >
                                    <FaEdit />
                                    <span>Editar</span>
                                </button>
                            )}
                            {onEliminar && (
                                <button
                                    onClick={onEliminar}
                                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors font-medium"
                                >
                                    <FaTrash />
                                    <span>Eliminar</span>
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

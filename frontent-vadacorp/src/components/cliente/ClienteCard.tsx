"use client";

import { FaUser, FaStore, FaPhone, FaEnvelope, FaMapMarkerAlt, FaClock, FaUserTie } from "react-icons/fa";
import type { Cliente } from "@/types/Cliente";

type ClienteCardProps = {
  cliente: Cliente;
  selected: boolean;
  onSelect: () => void;
  vendedorLabel?: string;
};

export default function ClienteCard({ cliente, selected, onSelect, vendedorLabel }: ClienteCardProps) {
  return (
    <div
      onClick={onSelect}
      className={`rounded-lg p-4 shadow-md transition-colors duration-100 cursor-pointer ${
        selected ? "bg-gray-300 shadow-lg" : "bg-white hover:shadow-lg"
      }`}
    >
      {/* Encabezado */}
      <div className="mb-3 flex items-center gap-2 border-b border-gray-200 pb-3">
        <div className={`rounded-full p-2 ${selected ? "bg-gray-600" : "bg-neutral-800"}`}>
          <FaUser className="text-white text-sm" />
        </div>
        <div className="flex-1">
          <h3 className={`text-base font-bold ${selected ? "text-gray-900" : "text-gray-800"}`}>
            {cliente.codigo !== undefined && (
              <span className="text-gray-500 text-xs font-mono mr-1">[{cliente.codigo}]</span>
            )}
            {cliente.nombre} {cliente.apellido}
          </h3>
        </div>
      </div>

      {/* Comercio */}
      {cliente.nombreComercio && (
        <div className="mb-3 flex items-start gap-3">
          <FaStore className={`mt-0.5 flex-shrink-0 text-lg ${selected ? "text-gray-700" : "text-gray-600"}`} />
          <div className="flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Comercio</p>
            <p className={`text-sm font-medium ${selected ? "text-gray-900" : "text-gray-800"}`}>
              {cliente.nombreComercio}
            </p>
          </div>
        </div>
      )}

      {/* Telefono */}
      <div className="mb-3 flex items-start gap-3">
        <FaPhone className={`mt-0.5 flex-shrink-0 text-lg ${selected ? "text-gray-700" : "text-gray-600"}`} />
        <div className="flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Telefono</p>
          <p className={`text-sm font-medium ${selected ? "text-blue-700" : "text-blue-600"}`}>{cliente.telefono}</p>
        </div>
      </div>

      {/* Email */}
      <div className="mb-3 flex items-start gap-3">
        <FaEnvelope className={`mt-0.5 flex-shrink-0 text-lg ${selected ? "text-gray-700" : "text-gray-600"}`} />
        <div className="flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Email</p>
          <p className={`break-all text-sm font-medium ${selected ? "text-blue-700" : "text-blue-600"}`}>
            {cliente.email}
          </p>
        </div>
      </div>

      {/* Ubicacion */}
      <div className="mb-3 flex items-start gap-3">
        <FaMapMarkerAlt className={`mt-0.5 flex-shrink-0 text-lg ${selected ? "text-gray-700" : "text-gray-600"}`} />
        <div className="flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Ubicacion</p>
          <p className={`text-sm font-medium ${selected ? "text-gray-900" : "text-gray-800"}`}>
            {cliente.direccion}
          </p>
          <p className="mt-1 text-xs text-gray-600">
            {cliente.ciudad}, {cliente.provincia}
          </p>
        </div>
      </div>

      {/* Horario */}
      {cliente.horarioLaboral && (
        <div className="flex items-start gap-3">
          <FaClock className={`mt-0.5 flex-shrink-0 text-lg ${selected ? "text-gray-700" : "text-gray-600"}`} />
          <div className="flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Horario</p>
            <p className={`text-sm font-medium ${selected ? "text-gray-900" : "text-gray-800"}`}>
              {cliente.horarioLaboral}
            </p>
          </div>
        </div>
      )}

      {/* Vendedor */}
      {vendedorLabel && (
        <div className="mt-3 flex items-start gap-3">
          <FaUserTie className={`mt-0.5 flex-shrink-0 text-lg ${selected ? "text-gray-700" : "text-gray-600"}`} />
          <div className="flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Vendedor</p>
            <p className={`text-sm font-medium ${selected ? "text-gray-900" : "text-gray-800"}`}>
              {vendedorLabel}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

import Link from 'next/link';
import { FaEdit } from "react-icons/fa";
import { MdDelete } from "react-icons/md";
import type { Admin } from "@/types/Admin";

interface VendedorCardProps {
  vendedor: Admin;
  onEdit?: () => void;
  onDelete?: () => void;
  onReactivar?: () => void;
}

export default function VendedorCard({ vendedor, onEdit, onDelete, onReactivar }: VendedorCardProps) {
  const isInactivo = vendedor.activo === false;
  
  return (
    <div className={`bg-white rounded-xl shadow p-6 flex flex-col gap-2 hover:shadow-lg transition-shadow w-full max-w-[260px] ${isInactivo ? 'opacity-70' : ''}`}>
      <div className="flex flex-col items-center gap-3 mb-2">
        <div className="w-28 h-28 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xl font-bold">
          {vendedor.nombre?.[0] || ''}
        </div>
        <div className='flex flex-col text-center'>
          <div className="font-semibold text-lg text-gray-800">
            {vendedor.nombre} {vendedor.apellido}
          </div>
          <div className="text-xs text-gray-500">Vendedor</div>
          {isInactivo && (
            <span className="bg-red-100 text-red-700 text-xs font-semibold px-2 py-1 rounded border border-red-300 mt-1">
              INACTIVO
            </span>
          )}
        </div>
      </div>
      {isInactivo && onReactivar ? (
        <div className="flex items-center justify-center mb-2">
          <button 
            onClick={onReactivar} 
            className="bg-green-500 hover:bg-green-600 text-white text-sm font-semibold px-4 py-2 rounded transition-colors"
          >
            Reactivar
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-8 mb-2">
          <button onClick={onEdit} className="focus:outline-none flex items-center">
            <FaEdit className='text-2xl text-black transition-transform hover:scale-110 cursor-pointer align-middle leading-none' />
          </button>
          <button onClick={onDelete} className="focus:outline-none flex items-center">
            <MdDelete  className='text-2xl text-red-600 transition-transform hover:scale-110 cursor-pointer align-middle leading-none' />
          </button>
        </div>
      )}
      <div className="flex flex-col items-center gap-2.5 text-black text-sm">
        <h2 className='font-bold'>Contacto</h2>
        <div className="text-center">{vendedor.telefono}</div>
        {vendedor.usuario?.mail && (
          <div className="text-center text-gray-600">{vendedor.usuario.mail}</div>
        )}
      </div>
      {vendedor.direccion && (
        <div className="flex justify-center text-center text-gray-600 text-sm">
          {vendedor.direccion}
        </div>
      )}
    </div>
  )
}
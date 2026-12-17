'use client';

import { useState, useEffect, useMemo } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { IoReturnUpBack } from "react-icons/io5";
import { useRouter } from "next/navigation";
import Header from '@/components/layout/Header';
import Spinner from '@/components/ui/Spinner';
import useAuth from "@/hooks/auth/useAuth";
import { useSugerenciasVendedor } from "@/hooks/sugerencias/useSugerencias";
import { useSugerenciasNotificacion } from "@/hooks/sugerencias/useSugerenciasNotificacion";
import { useAuthGuard } from '@/hooks/auth/useAuthGuard';
import { useConfigStore } from '@/stores/configStore';

export default function SugerenciasVendedor() {
  const { user, loading: authLoading } = useAuthGuard('vendedor');
  
  const router = useRouter();
  const vendedorId = !authLoading && typeof user?.vendedorId === 'number' ? user.vendedorId : undefined;
  
  // Paginación
  const [page, setPage] = useState(1);
  const { itemsPerPage } = useConfigStore(user?.id);
  const limit = itemsPerPage;

  const [vistosLocal, setVistosLocal] = useState<Set<number>>(new Set());
  const [soloNoVistos, setSoloNoVistos] = useState(false);

  // Usar el hook con el ID del vendedor
  const {
    search,
    setSearch,
    filtered,
    total,
    loading,
    error,
    marcarComoVisto
  } = useSugerenciasVendedor(vendedorId, { page, limit }, soloNoVistos);

  const maxPage = Math.ceil(total / limit) || 1;

  const { limpiarNotificaciones, actualizarNotificaciones } = useSugerenciasNotificacion();

  // Limpiar notificaciones cuando el usuario accede a la página
  useEffect(() => {
    const timer = setTimeout(() => {
      limpiarNotificaciones();
    }, 1000);

    return () => clearTimeout(timer);
  }, [limpiarNotificaciones]);

  const handleMarcarVisto = async (sugerenciaId: number, visto: boolean) => {
    // Solo permitir marcar como visto, no desmarcar
    if (!visto) {
      return; // No hacer nada si intenta desmarcar
    }
    
    try {
      await marcarComoVisto(sugerenciaId, visto);
      
      // Actualizar estado local
      setVistosLocal(prev => {
        const newSet = new Set(prev);
        if (visto) {
          newSet.add(sugerenciaId);
        }
        return newSet;
      });

      // Actualizar las notificaciones del menú después de cambiar estado
      setTimeout(() => {
        actualizarNotificaciones();
      }, 500);

    } catch (error) {
      console.error('Error al marcar como visto:', error);
    }
  };

  const formatearFecha = (fecha: string) => {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit', 
      year: 'numeric'
    });
  };

  const calcularDiasTranscurridos = (fecha: string) => {
    const fechaSugerencia = new Date(fecha);
    const fechaActual = new Date();
    
    // Resetear las horas para comparar solo fechas
    fechaSugerencia.setHours(0, 0, 0, 0);
    fechaActual.setHours(0, 0, 0, 0);
    
    const diferenciaTiempo = fechaActual.getTime() - fechaSugerencia.getTime();
    const diferenciaDias = Math.floor(diferenciaTiempo / (1000 * 3600 * 24));
    
    if (diferenciaDias === 0) return "Hoy";
    if (diferenciaDias === 1) return "1 día";
    return `${diferenciaDias} días`;
  };

  // Mostrar pantalla de carga solo en el primer render
  if (loading) {
    return <Spinner />;
  }

  

  if (error) {
    return (
      <div className="min-h-screen bg-linear-to-b from-white to-gray-200">
        <Header title="Sugerencias" />
        <div className="flex justify-center items-center mt-8">
          <div className="text-red-600 font-medium">Error: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-white to-gray-200 pt-16">
      <Header title="Sugerencias" />
      
      {/* Botón volver fijo en el costado */}
      <button
        className="hidden md:flex bg-neutral-800 text-black fixed left-6 top-20 px-2 py-2 rounded cursor-pointer hover:bg-neutral-600 transition text-sm justify-center w-auto z-40"
        style={{ minWidth: 'unset', maxWidth: '60px' }}
        onClick={() => router.back()}
      >
        <IoReturnUpBack className="inline mr-1 text-white text-2xl font-bold" />
      </button>

      <div className="flex flex-col justify-center items-center mt-4 md:mt-8 px-2 sm:px-4">
        <div className="rounded-xl shadow-lg w-full max-w-5xl overflow-hidden">
          {/* Barra superior */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 px-6 py-5" style={{ background: "#232222" }}>
            <div className="flex items-center justify-center gap-3 w-full">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar..."
                  className="border-0 px-4 py-2.5 rounded w-full sm:w-[320px] bg-white text-black placeholder-gray-400 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none transition-all duration-200"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <label className="flex items-center gap-2 bg-white px-3 py-2.5 rounded cursor-pointer hover:bg-gray-50 transition-colors">
                <input
                  type="checkbox"
                  checked={soloNoVistos}
                  onChange={e => {
                    setSoloNoVistos(e.target.checked);
                    setPage(1); // Resetear página al cambiar el filtro
                  }}
                  className="w-4 h-4 accent-blue-600 cursor-pointer"
                />
                <span className="text-sm text-gray-700 whitespace-nowrap">No vistas</span>
              </label>
            </div>
          </div>

          {/* Contenedor principal estilo tabla */}
          <div style={{ background: "#ededed" }}>
            {/* Headers de tabla - Responsive */}
            <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-4 text-sm font-semibold text-gray-700" style={{ background: "#d1d1d1" }}>
              <div className="col-span-2 text-center">Hace</div>
              <div className="col-span-6">Sugerencias</div>
              <div className="col-span-2 text-center">Fecha</div>
              <div className="col-span-2 text-center">Visto</div>
            </div>
            
            {/* Headers móvil */}
            <div className="md:hidden px-4 py-3 text-sm font-semibold text-gray-700" style={{ background: "#d1d1d1" }}>
              Lista de Sugerencias
            </div>

            {/* Lista de sugerencias */}
            <div className="p-4 space-y-3">
              {(!loading && filtered.length === 0) ? (
                <div className="text-center py-16 bg-white rounded-xl mx-4">
                  <div className="text-6xl mb-4">📝</div>
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">
                    {search ? "Sin resultados" : soloNoVistos ? "Sin sugerencias no vistas" : "Sin sugerencias"}
                  </h3>
                  <p className="text-gray-500 mb-6">
                    {search ? "No se encontraron sugerencias con ese término." : soloNoVistos ? "Ya viste todas tus sugerencias." : "No tienes sugerencias asignadas."}
                  </p>
                </div>
              ) : (
                filtered.map((s) => {
                  // LÓGICA CORREGIDA: Una sugerencia está vista si:
                  // 1. El backend dice que está vista (s.visto === true), O
                  // 2. El usuario la marcó como vista localmente
                  const estaVisto = s.visto === true || vistosLocal.has(s.id);
                  const esNueva = !estaVisto; // Solo es nueva si NO está vista
                  return (
                    <div 
                      key={s.id} 
                      className={`rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-all duration-200`}
                      style={{ 
                        background: esNueva ? "#f0f9ff" : "white" // Azul claro si es nueva, blanco si está vista
                      }}
                    >
                      {/* Desktop Layout */}
                      <div className="hidden md:grid md:grid-cols-12 gap-4 items-center">
                        {/* Tiempo transcurrido */}
                        <div className="col-span-2 text-center pt-1">
                          <div className="flex items-center justify-center gap-2">
                            {esNueva && <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-pulse"></span>}
                            <span className="text-sm font-medium text-gray-700">
                              {calcularDiasTranscurridos(s.fecha)}
                            </span>
                          </div>
                        </div>
                        {/* Mensaje */}
                        <div className="col-span-6">
                          <p className={`text-sm leading-relaxed wrap-break-word hyphens-auto ${
                            esNueva ? 'text-gray-900 font-medium' : 'text-gray-600'
                          }`}>
                            {s.mensaje}
                          </p>
                        </div>
                        {/* Fecha */}
                        <div className="col-span-2 text-center pt-1">
                          <span className="text-sm text-gray-700 font-medium">
                            {formatearFecha(s.fecha)}
                          </span>
                        </div>
                        {/* Ojo para visto */}
                        <div className="col-span-2 flex justify-center pt-1">
                          <button
                            onClick={() => handleMarcarVisto(s.id, !estaVisto)}
                            disabled={estaVisto}
                            className={`p-2 rounded-full transition-all duration-200 ${
                              estaVisto 
                                ? 'text-gray-400 cursor-not-allowed' 
                                : 'text-green-600 hover:text-green-700 hover:scale-110 cursor-pointer'
                            }`}
                            title={estaVisto ? 'Ya marcado como visto' : 'Marcar como visto'}
                          >
                            {estaVisto ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                          </button>
                        </div>
                      </div>
                      {/* Mobile Layout */}
                      <div className="md:hidden space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {esNueva && <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-pulse"></span>}
                            <span className="text-sm font-medium text-gray-700">
                              {calcularDiasTranscurridos(s.fecha)}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-gray-600">
                              {formatearFecha(s.fecha)}
                            </span>
                            <button
                              onClick={() => handleMarcarVisto(s.id, !estaVisto)}
                              disabled={estaVisto}
                              className={`p-2 rounded-full transition-all duration-200 ${
                                estaVisto 
                                  ? 'text-gray-400 cursor-not-allowed'
                                  : 'text-green-600 hover:text-green-700 hover:scale-110 cursor-pointer'
                              }`}
                              title={estaVisto ? 'Ya marcado como visto' : 'Marcar como visto'}
                            >
                              {estaVisto ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                            </button>
                          </div>
                        </div>
                        
                        <div>
                          <p className={`text-sm leading-relaxed wrap-break-word ${
                            esNueva ? 'text-gray-900 font-medium' : 'text-gray-600'
                          }`}>
                            {s.mensaje}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
        
        {/* Controles de paginación - fuera del contenedor */}
        {(page > 1 || filtered.length === limit) && (
          <div className="flex flex-row flex-nowrap justify-center items-center gap-3 sm:gap-4 py-4 px-2 sm:px-6">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className="px-4 py-2 text-base bg-neutral-800 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-600 transition cursor-pointer "
            >
              Anterior
            </button>
            <span className="text-base text-gray-900  whitespace-nowrap px-2">
              Página {page} de {maxPage}
            </span>
            <button
              disabled={page >= maxPage}
              onClick={() => setPage(p => p + 1)}
              className="px-4 py-2 text-base bg-neutral-800 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-600 transition cursor-pointer "
            >
              Siguiente
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
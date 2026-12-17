'use client';

import { useState, useEffect, useMemo } from "react";
import { FaEye, FaEdit } from "react-icons/fa"; 
import { MdDelete } from "react-icons/md";     
import { IoMdAddCircle } from "react-icons/io";
import { IoReturnUpBack } from "react-icons/io5";
import { useRouter } from "next/navigation";
import Header from '@/components/layout/Header';
import Spinner from '@/components/ui/Spinner';
import ModalSugerenciaMulti from "@/components/sugerencia/ModalSugerenciaMulti";
import VendedorMultiSelector from "@/components/vendedor/VendedorMultiSelector";
import type { Vendedor } from "@/components/vendedor/VendedorMultiSelector";
import { useVendedor } from "@/hooks/vendedor/useVendedor";
import EliminarSugerenciaConfirmacion from "@/components/sugerencia/EliminarSugerenciaConfirmacion";
import useAuth from "@/hooks/auth/useAuth";
import { useSugerencias, type Sugerencia } from "@/hooks/sugerencias/useSugerencias";
import { useAuthGuard } from '@/hooks/auth/useAuthGuard';
import { useConfigStore } from '@/stores/configStore';


export default function SugerenciasAdmin() {
  const { user, loading } = useAuthGuard('administrador');
  const { itemsPerPage: limit } = useConfigStore(user?.id);
  
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [vendedoresSeleccionados, setVendedoresSeleccionados] = useState<number[]>([]);
  const [todosSeleccionado, setTodosSeleccionado] = useState(true);
  const [mensaje, setMensaje] = useState("");
  const [showEliminarModal, setShowEliminarModal] = useState(false);
  const [sugerenciaAEliminar, setSugerenciaAEliminar] = useState<number | null>(null);
  const [editVendedoresSeleccionados, setEditVendedoresSeleccionados] = useState<number[]>([]);
  const [editTodosSeleccionado, setEditTodosSeleccionado] = useState(true);

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [soloNoVistosPorTodos, setSoloNoVistosPorTodos] = useState(false);

  

  // Vendedores - SIEMPRE llamar este hook
  const { vendedores: rawVendedores } = useVendedor();

 
  // 
  const vendedores: Vendedor[] = rawVendedores
    .filter((v) => typeof v.id === "number" && typeof v.nombre === "string")
    .map((v) => ({
      id: v.id as number,
      nombre: v.nombre,
      apellido: v.apellido || ''
    }));
  

  // Hook sugerencias  
  // Para administradores, usar el administradorId
  const adminId = user?.administradorId || user?.id;
  
  const {
    search,
    setSearch,
    editId,
    setEditId,
    editMensaje,
    setEditMensaje,
    addSugerencia,
    editSugerencia,
    deleteSugerencia,
    filtered,
    total,
    loading: loadingSugerencias
  } = useSugerencias(vendedores, adminId, { page, limit }, soloNoVistosPorTodos);

  const maxPage = Math.max(1, Math.ceil(total / limit));

  useEffect(() => {
    if (loadingSugerencias) return;
    setIsInitialLoading(false);
  }, [loadingSugerencias]);

  // Mostrar pantalla de carga solo en el primer render
  if (isInitialLoading || loading || loadingSugerencias) {
    return <Spinner />;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Acceso Requerido</h2>
          <p className="text-gray-600 mb-6">Necesitas iniciar sesión para acceder a esta página.</p>
          <button
            onClick={() => window.location.href = '/login'}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Ir al Login
          </button>
        </div>
      </div>
    );
  }

  const handleDelete = (id: number) => {
    setSugerenciaAEliminar(id);
    setShowEliminarModal(true);
  };

  const confirmarEliminar = async () => {
    if (sugerenciaAEliminar !== null) {
      await deleteSugerencia(sugerenciaAEliminar);
      setShowEliminarModal(false);
      setSugerenciaAEliminar(null);
    }
  };

  const handleAddSugerencia = async () => {
    console.log('🚀 handleAddSugerencia - Estado actual:', {
      todosSeleccionado,
      vendedoresSeleccionados,
      mensaje
    });

    try {
      // LÓGICA CORREGIDA: Usar el estado correcto
      if (todosSeleccionado) {
        console.log('📤 Enviando a TODOS los vendedores');
        await addSugerencia(mensaje, "todos");
      } else {
        console.log('📤 Enviando a vendedores seleccionados:', vendedoresSeleccionados);
        await addSugerencia(mensaje, vendedoresSeleccionados);
      }
      
      // Limpiar formulario
      setMensaje("");
      setVendedoresSeleccionados([]);
      setTodosSeleccionado(true);
      setModalOpen(false);
      
      console.log('✅ Sugerencia creada y modal cerrado');
    } catch (error) {
      console.error('❌ Error al crear sugerencia:', error);
    }
  };

  const handleVendedoresChange = (nuevosVendedores: number[]) => {
    console.log('🔄 handleVendedoresChange:', nuevosVendedores);
    setVendedoresSeleccionados(nuevosVendedores);
  };

  const handleTodosChange = (todos: boolean) => {
    console.log('🔄 handleTodosChange:', todos);
    setTodosSeleccionado(todos);
  };

  type Sugerencia = {
    id: number;
    mensaje: string;
    todos?: boolean;
    vendedores?: { id: number; nombre: string }[];
  };
  const handleEdit = (s: Sugerencia) => {
    setEditId(s.id);
    setEditMensaje(s.mensaje);
    
    // Configurar vendedores para edición basado en la sugerencia actual
    if (s.todos) {
      setEditTodosSeleccionado(true);
      setEditVendedoresSeleccionados([]);
    } else {
      setEditTodosSeleccionado(false);
  setEditVendedoresSeleccionados(s.vendedores?.map((v) => v.id) || []);
    }
  };

  const handleSaveEdit = async () => {
    const vendedoresToSend = editTodosSeleccionado ? "todos" : editVendedoresSeleccionados;
    await editSugerencia(editId!, editMensaje, vendedoresToSend);
    setEditId(null);
  };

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

      <div className="flex flex-col justify-center items-center mt-4 md:mt-8 px-3 sm:px-4 lg:px-6">
        <div className="rounded-xl shadow-lg w-full max-w-5xl overflow-visible">
          {/* Barra superior */}
          <div className="flex sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0 px-3 sm:px-6 py-3 sm:py-5 "  style={{ background: '#232222' }}>
            {/* Input y checkbox centrados en desktop */}
            <div className="flex flex-row items-center sm:items-center sm:justify-center w-full sm:w-auto gap-2 sm:gap-4 mx-auto mt-2 sm:mt-0 ">
              <input
                type="text"
                placeholder="Buscar sugerencias..."
                className="border-0 px-2 sm:px-4 py-3 sm:py-2.5 rounded  max-w-[220px] sm:w-[320px] sm:max-w-md bg-white text-black placeholder-gray-400 text-xs sm:text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none transition-all duration-200"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <label className="flex items-center gap-1 bg-white px-2 sm:px-3 py-1 sm:py-2.5 rounded cursor-pointer hover:bg-gray-50 transition-colors">
                <input
                  type="checkbox"
                  checked={soloNoVistosPorTodos}
                  onChange={e => setSoloNoVistosPorTodos(e.target.checked)}
                  className="w-3 h-3 sm:w-4 sm:h-4 accent-blue-600 cursor-pointer"
                />
                <span className="text-xs sm:text-sm text-gray-700 whitespace-nowrap">Pendientes</span>
              </label>
            </div>
            {/* Botón agregar a la derecha en desktop */}
            <div className="flex justify-end items-center sm:justify-end w-full sm:w-auto">
              <button
                onClick={() => setModalOpen(true)}
                className="bg-white p-2 rounded-full transition-colors duration-200 shadow-lg cursor-pointer"
                title="Añadir sugerencia"
              >
                <IoMdAddCircle className="text-2xl text-gray-900 hover:scale-125 transition-transform duration-200" />
              </button>
            </div>
          </div>

          {/* Contenedor principal estilo tabla */}
          <div style={{ background: "#ededed" }}>
            {/* Headers de tabla - Responsive */}
            <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-4 text-sm font-semibold text-gray-700" style={{ background: "#d1d1d1" }}>
              <div className="col-span-1 text-center">Visto</div>
              <div className="col-span-5">Sugerencias</div>
              <div className="col-span-4 text-center">Vendedores</div>
              <div className="col-span-2 text-center">Acciones</div>
            </div>
            
            {/* Headers móvil */}
            <div className="md:hidden px-4 py-3 text-sm font-semibold text-gray-700" style={{ background: "#d1d1d1" }}>
              Lista de Sugerencias
            </div>

            {/* Lista de sugerencias */}
            <div className="p-4 space-y-3">
              {(!loadingSugerencias && !isInitialLoading && Array.isArray(filtered) && filtered.length === 0) ? (
                <div className="text-center py-16 bg-white rounded-xl mx-4">
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">
                    {search ? "Sin resultados" : soloNoVistosPorTodos ? "Sin sugerencias pendientes" : "Sin sugerencias"}
                  </h3>
                  <p className="text-gray-500">
                    {search ? "No se encontraron sugerencias con ese término." : soloNoVistosPorTodos ? "Todos los vendedores vieron todas las sugerencias." : "Aún no se han creado sugerencias."}
                  </p>
                </div>
              ) : (
                Array.isArray(filtered) && filtered.map((s: Sugerencia) => (
                  <div 
                    key={s.id} 
                    className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-all duration-200"
                  >
                    {editId === s.id ? (
                      // Modo edición - Responsive
                      <>
                        {/* Desktop Layout */}
                        <div className="hidden md:grid md:grid-cols-12 gap-4 items-center">
                          <div className="col-span-1 text-center">
                            <div className="flex items-center justify-center gap-1 text-gray-600">
                              <FaEye className="text-green-600" />
                              <span className="text-sm font-medium">{Number((s as { vistos?: number }).vistos ?? 0)}</span>
                            </div>
                          </div>
                          
                          <div className="col-span-5">
                            <textarea
                              value={editMensaje}
                              onChange={e => setEditMensaje(e.target.value)}
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-sm"
                              rows={2}
                              placeholder="Escribe tu sugerencia..."
                            />
                          </div>
                          
                          <div className="col-span-4">
                            <VendedorMultiSelector
                              vendedores={vendedores}
                              vendedoresSeleccionados={editVendedoresSeleccionados}
                              todosSeleccionado={editTodosSeleccionado}
                              onVendedoresChange={setEditVendedoresSeleccionados}
                              onTodosChange={setEditTodosSeleccionado}
                            />
                          </div>
                          
                          <div className="col-span-2 flex gap-1 justify-center">
                            <button
                              onClick={handleSaveEdit}
                              className="text-blue-600 hover:text-blue-800 p-2 transition-colors cursor-pointer"
                              title="Guardar"
                            >
                              ✓
                            </button>
                            <button
                              onClick={() => setEditId(null)}
                              className="text-gray-500 hover:text-gray-700 p-2 transition-colors cursor-pointer"
                              title="Cancelar"
                            >
                              ✖
                            </button>
                          </div>
                        </div>

                        {/* Mobile Layout */}
                        <div className="md:hidden space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-gray-600">
                              <FaEye className="text-green-600" />
                              <span className="text-sm font-medium">{Number((s as { vistos?: number }).vistos ?? 0)} vistos</span>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={handleSaveEdit}
                                className="bg-blue-600 text-white px-3 py-1 rounded text-sm cursor-pointer"
                              >
                                Guardar
                              </button>
                              <button
                                onClick={() => setEditId(null)}
                                className="bg-gray-500 text-white px-3 py-1 rounded text-sm cursor-pointer"
                              >
                                Cancelar
                              </button>
                            </div>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Mensaje:</label>
                            <textarea
                              value={editMensaje}
                              onChange={e => setEditMensaje(e.target.value)}
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-sm"
                              rows={3}
                              placeholder="Escribe tu sugerencia..."
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Vendedores:</label>
                            <VendedorMultiSelector
                              vendedores={vendedores}
                              vendedoresSeleccionados={editVendedoresSeleccionados}
                              todosSeleccionado={editTodosSeleccionado}
                              onVendedoresChange={setEditVendedoresSeleccionados}
                              onTodosChange={setEditTodosSeleccionado}
                            />
                          </div>
                        </div>
                      </>
                    ) : (
                      // Modo visualización - Responsive
                      <>
                        {/* Desktop Layout */}
                        <div className="hidden md:grid md:grid-cols-12 gap-4 items-center">
                          {/* Visto por */}
                          <div className="col-span-1 text-center pt-1">
                            <div className="flex items-center justify-center gap-1 text-gray-600">
                              <FaEye className="text-green-600" />
                              <span className="text-sm font-medium">{Number((s as { vistos?: number }).vistos ?? 0)}</span>
                            </div>
                          </div>

                          {/* Sugerencias */}
                          <div className="col-span-5">
                            <p className="text-gray-800 text-sm leading-relaxed wrap-break-word hyphens-auto">
                              {s.mensaje}
                            </p>
                          </div>

                          {/* Vendedores */}
                          <div className="col-span-4 text-center pt-1">
                            <div className="text-xs text-gray-600">
                              {s.todos ? (
                                <span className="bg-gray-200 px-2 py-1 rounded">Todos</span>
                              ) : (
                                <div className="flex flex-wrap justify-center gap-1">
                                  {s.vendedores?.slice(0, 3).map((v: { id: number; nombre: string }) => (
                                    <span key={v.id} className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                                      {v.nombre}
                                    </span>
                                  ))}
                                  {s.vendedores && s.vendedores.length > 3 && (
                                    <span className="text-gray-500 px-2 py-1">
                                      +{s.vendedores.length - 3}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Acciones */}
                          <div className="col-span-2 flex gap-1 justify-center pt-1">
                            <button 
                              onClick={() => handleEdit(s)}
                              className="text-blue-600 hover:text-blue-800 p-2 transition-colors cursor-pointer"
                              title="Editar"
                            >
                              <FaEdit />
                            </button>
                            <button 
                              onClick={() => handleDelete(s.id)}
                              className="text-red-500 hover:text-red-700 p-2 transition-colors cursor-pointer"
                              title="Eliminar"
                            >
                              <MdDelete />
                            </button>
                          </div>
                        </div>

                        {/* Mobile Layout */}
                        <div className="md:hidden space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-gray-600">
                              <FaEye className="text-green-600" />
                              <span className="text-sm font-medium">{Number((s as { vistos?: number }).vistos ?? 0)} vistos</span>
                            </div>
                            <div className="flex gap-2">
                              <button 
                                onClick={() => handleEdit(s)}
                                className="text-blue-600 hover:text-blue-800 p-2 transition-colors cursor-pointer"
                                title="Editar"
                              >
                                <FaEdit />
                              </button>
                              <button 
                                onClick={() => handleDelete(s.id)}
                                className="text-red-500 hover:text-red-700 p-2 transition-colors cursor-pointer"
                                title="Eliminar"
                              >
                                <MdDelete />
                              </button>
                            </div>
                          </div>
                          
                          <div>
                            <p className="text-gray-800 text-sm leading-relaxed wrap-break-word">
                              {s.mensaje}
                            </p>
                          </div>
                          
                          <div className="flex flex-wrap gap-1">
                            <span className="text-xs text-gray-500 mr-2">Vendedores:</span>
                            {s.todos ? (
                              <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs">Todos</span>
                            ) : (
                              s.vendedores?.map((v: { id: number; nombre: string }) => (
                                <span key={v.id} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                                  {v.nombre}
                                </span>
                              ))
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Controles de paginación - fuera del contenedor */}
        {(page > 1 || (filtered?.length ?? 0) === limit) && (
          <div className="flex justify-center items-center gap-4 py-4">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className={`px-4 py-2 rounded ${page === 1
                ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                : 'bg-neutral-600 hover:bg-neutral-700 text-white cursor-pointer'
              }`}
            >
              Anterior
            </button>
            <span className='text-black'>
              Página {page} de {maxPage}
            </span>
            <button
              disabled={page >= maxPage}
              onClick={() => setPage(p => p + 1)}
              className={`px-4 py-2 rounded ${page >= maxPage
                ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                : 'bg-neutral-800 hover:bg-neutral-900 text-white cursor-pointer'
              }`}
            >
              Siguiente
            </button>
          </div>
        )}
      </div>

      {/* Modales */}
      <EliminarSugerenciaConfirmacion
        open={showEliminarModal}
        onClose={() => {
          setShowEliminarModal(false);
          setSugerenciaAEliminar(null);
        }}
        onConfirm={confirmarEliminar}
      />

      {/* Modal - CORREGIR LAS PROPS */}
      <ModalSugerenciaMulti
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setMensaje("");
          setVendedoresSeleccionados([]);
          setTodosSeleccionado(true);
        }}
        vendedores={vendedores}
        vendedoresSeleccionados={vendedoresSeleccionados}
        todosSeleccionado={todosSeleccionado}
        onVendedoresChange={handleVendedoresChange}
        onTodosChange={handleTodosChange}
        valueMensaje={mensaje}
        onChangeMensaje={setMensaje}
        onSubmit={handleAddSugerencia}
      />
    </div>
  );
}
'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ClientesFilters } from '@/hooks/cliente/useClientes';
import { useRouter } from 'next/navigation';
import { IoMdAddCircle } from 'react-icons/io';
import { FaEdit } from 'react-icons/fa';
import { MdDelete, MdCheckCircle } from 'react-icons/md';
import { IoFilterSharp } from "react-icons/io5";
import { toast } from 'react-hot-toast';

import Header from '@/components/layout/Header';
import Spinner from '@/components/ui/Spinner';
import RegistroClienteForm from '@/components/cliente/RegistroClienteForm';
import EditarClienteForm from '@/components/cliente/EditarClienteForm';
import EliminarClienteConfirmacion from '@/components/cliente/EliminarClienteConfirmacion';
import ModalConfirmacion from '@/components/ui/ModalConfirmacion';
import ClienteCard from '@/components/cliente/ClienteCard';
import BotonVolver from '@/components/layout/BotonVolver';
import FiltrosClientes from '@/components/cliente/FiltrosClientes';

import { useClientes } from '@/hooks/cliente/useClientes';
import { useReactivarCliente } from '@/hooks/cliente/useReactivarCliente';
import { useAddCliente } from '@/hooks/cliente/useAddCliente';
import { useEditCliente } from '@/hooks/cliente/useEditCliente';
import { useDelCliente } from '@/hooks/cliente/useDelCliente';
import { useAuthGuard } from '@/hooks/auth/useAuthGuard';
import { useValidarEliminarCliente } from '@/hooks/cliente/useValidarEliminarCliente';
import { Cliente } from '@/types/Cliente';
import { useConfigStore } from '@/stores/configStore';

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
}

export default function ClientesVendedor() {
  const { user, loading: authLoading } = useAuthGuard("vendedor");

  const { itemsPerPage: limit } = useConfigStore(user?.id);



  const vendedorId = !authLoading && typeof user?.vendedorId === 'number' ? user.vendedorId : null;

  const [filtros, setFiltros] = useState<ClientesFilters>({});
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [mostrarInactivos, setMostrarInactivos] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showFiltrosModal, setShowFiltrosModal] = useState(false);

  // Actualiza filtros cuando vendedorId esté disponible
  useEffect(() => {
    if (vendedorId !== null) {
      setFiltros(prev => ({ ...prev, vendedorId }));
    }
  }, [vendedorId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
      setSelectedId(null);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Bloquear useClientes hasta que vendedorId esté disponible
  const { clientes, total, refetch } = useClientes(
    vendedorId !== null
      ? { ...filtros, vendedorId, ...(debouncedSearch ? { nombre: debouncedSearch } : {}) }
      : { ...filtros, vendedorId: null },
    { page, limit },
    { enabled: vendedorId !== null }
  );

  const maxPage = Math.max(1, Math.ceil(total / limit));
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [mensajeAdvertencia, setMensajeAdvertencia] = useState<string>('');
  
  // Estados para reactivación
  const [showReactivarModal, setShowReactivarModal] = useState(false);
  const [showExitoModal, setShowExitoModal] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');

  // Obtener clientes inactivos
  const { clientes: clientesInactivos } = useClientes(
    vendedorId !== null ? { estado: 'inactivos', vendedorId } : { vendedorId: null },
    {},
    { enabled: vendedorId !== null && mostrarInactivos }
  );

  const { addCliente } = useAddCliente();
  const { editCliente } = useEditCliente();
  const { deleteCliente } = useDelCliente();
  const { reactivarCliente } = useReactivarCliente();
  const { validarEliminacion } = useValidarEliminarCliente();

  

  const clientesVisibles = mostrarInactivos ? clientesInactivos : clientes;

  const filteredClientes = useMemo(() => {
    // Cuando no hay búsqueda o se usan clientes activos, el servidor ya filtró
    if (!mostrarInactivos) return clientesVisibles;
    // Para inactivos (cargados todos de una vez) se filtra localmente
    const criterio = normalize(search.toLowerCase());
    if (!criterio) return clientesVisibles;
    return clientesVisibles.filter((cliente: Cliente) => {
      const nombreCompleto = normalize(`${cliente.nombre} ${cliente.apellido}`.toLowerCase());
      const comercio = normalize(cliente.nombreComercio?.toLowerCase() ?? '');
      const codigo = cliente.codigo?.toString() ?? '';
      return nombreCompleto.includes(criterio) || comercio.includes(criterio) || codigo.includes(criterio);
    });
  }, [clientesVisibles, search, mostrarInactivos]);

  const clienteSeleccionado = useMemo(() => {
    if (selectedId === null) return null;
    return filteredClientes.find((cliente: Cliente) => cliente.id === selectedId) ?? null;
  }, [filteredClientes, selectedId]);

  if (authLoading) {
    return <Spinner />;
  }

  if (vendedorId === null) {
    return null;
  }


  const handleAdd = () => {
    setSelectedId(null);
    setModalMode('create');
  };

  const handleEdit = () => {
    if (!clienteSeleccionado) {
      toast.error('Selecciona un cliente primero');
      return;
    }
    if (!clienteSeleccionado.activo) {
      toast.error('No se puede editar un cliente inactivo');
      return;
    }
    setModalMode('edit');
  };

  const handleDelete = async () => {
    if (!clienteSeleccionado) {
      toast.error('Selecciona un cliente primero');
      return;
    }
    
    // Verificar si el cliente está inactivo
    if (!clienteSeleccionado.activo) {
      toast.error('No se puede eliminar un cliente inactivo');
      return;
    }
    
    // Validar si tiene visitas pendientes
    const { puedeEliminar, tieneVisitasPendientes, mensaje } = await validarEliminacion(clienteSeleccionado.id);
    
    if (!puedeEliminar) {
      toast.error(mensaje || 'No se puede eliminar este cliente');
      return;
    }
    
    // Si tiene visitas pendientes, guardar el mensaje de advertencia
    if (tieneVisitasPendientes && mensaje) {
      setMensajeAdvertencia(mensaje);
    } else {
      setMensajeAdvertencia('');
    }
    
    setShowDeleteModal(true);
  };

  const confirmarReactivacion = async () => {
    if (selectedId !== null) {
      const cliente = filteredClientes.find((c: Cliente) => c.id === selectedId);
      if (cliente) {
        try {
          await reactivarCliente({ clienteId: cliente.id });
          setShowReactivarModal(false);
          setMensajeExito(`Cliente ${cliente.nombre} ${cliente.apellido} reactivado exitosamente`);
          setShowExitoModal(true);
          setSelectedId(null);
          // React Query actualiza automáticamente con invalidateQueries
        } catch (error) {
          toast.error("Error al reactivar el cliente");
          console.error(error);
        }
      }
    }
  };

  return (
    <div className='min-h-screen flex flex-col gap-0 bg-linear-to-b from-white to-gray-200'>
      <Header title='Clientes' />
      <BotonVolver />

      <div className='flex flex-col gap-0 items-center mb-20'>
        <div className="w-full max-w-[1380px] flex justify-center mt-[155px] md:mt-5 bg-neutral-700 md:rounded-t-lg">
          <div
            className="bg-neutral-700/95 rounded-b-lg flex flex-col md:flex-row md:flex-nowrap items-center justify-between px-2 py-2 md:px-8 md:py-4 gap-2 md:gap-0 z-30 fixed top-16 left-0 right-0 w-full md:static md:top-0 md:left-auto md:right-auto md:w-auto"
            style={{ maxWidth: '1380px' }}
          >
            {/* Primera fila en mobile: Filtro + Botones de acción */}
            <div className="flex w-full md:w-auto gap-2 md:gap-8 items-center justify-between md:justify-start order-1 md:order-1">
              <button onClick={() => setShowFiltrosModal(prev => !prev)}>
                <IoFilterSharp className="text-2xl md:text-3xl text-white transition-transform hover:scale-110 cursor-pointer leading-none" />
              </button>
              {showFiltrosModal && (
                <FiltrosClientes
                  open={showFiltrosModal}
                  onConfirm={filtrosSeleccionados => {
                    // Para vendedores: siempre mantener su vendedorId, eliminar cualquier vendedorId que venga de los filtros
                    const { vendedorId: _, ...filtrosSinVendedor } = filtrosSeleccionados;
                    setFiltros(
                      vendedorId !== null
                        ? { ...filtrosSinVendedor, vendedorId }
                        : { ...filtrosSeleccionados }
                    );
                    setPage(1); // Resetear a página 1 cuando cambian los filtros
                  }}
                  onClose={() => setShowFiltrosModal(false)}
                  initialProvincia={filtros.provincia || ''}
                  initialCiudad={filtros.ciudad || ''}
                  initialHorario={filtros.horario || ''}
                  initialEstado={filtros.estado || 'activos'}
                />
              )}

              {/* Botones en mobile */}
              <div className="flex md:hidden gap-2 items-center">
                <button
                  className="bg-white text-black rounded-full p-2 shadow hover:bg-gray-200 flex items-center justify-center"
                  title="Registrar cliente"
                  onClick={handleAdd}
                >
                  <IoMdAddCircle className="text-xl text-black transition-transform hover:scale-110 cursor-pointer leading-none" />
                </button>

                <button
                  className="bg-white text-black rounded-full p-2 shadow hover:bg-gray-200 flex items-center justify-center"
                  title="Editar cliente"
                  onClick={handleEdit}
                >
                  <FaEdit className="text-xl text-black transition-transform hover:scale-110 cursor-pointer leading-none" />
                </button>

                <button
                  className="bg-white text-black rounded-full p-2 shadow hover:bg-gray-200 flex items-center justify-center"
                  title="Eliminar cliente"
                  onClick={handleDelete}
                >
                  <MdDelete className="text-xl text-red-600 transition-transform hover:scale-110 cursor-pointer leading-none" />
                </button>
              </div>
            </div>

            {/* Buscador - segunda fila en mobile */}
            <input
              type="text"
              placeholder="Buscar por nombre o comercio"
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                setSelectedId(null);
              }}
              className="bg-white text-black px-4 py-2 rounded w-full md:w-[600px] md:mx-4 border border-gray-300 shadow-sm focus:border-gray-400 focus:ring-1 focus:ring-gray-400 text-sm md:text-base order-2 md:order-2"
            />

            {/* Botones en desktop - después del buscador */}
            <div className="hidden md:flex gap-2 md:gap-4 items-center shrink-0 order-3 md:order-3">
              <button
                className="bg-white text-black rounded-full p-2 shadow hover:bg-gray-200 flex items-center justify-center"
                title="Registrar cliente"
                onClick={handleAdd}
              >
                <IoMdAddCircle className="text-2xl text-black transition-transform hover:scale-110 cursor-pointer leading-none" />
              </button>

              <button
                className="bg-white text-black rounded-full p-2 shadow hover:bg-gray-200 flex items-center justify-center"
                title="Editar cliente"
                onClick={handleEdit}
              >
                <FaEdit className="text-2xl text-black transition-transform hover:scale-110 cursor-pointer leading-none" />
              </button>

              <button
                className="bg-white text-black rounded-full p-2 shadow hover:bg-gray-200 flex items-center justify-center"
                title="Eliminar cliente"
                onClick={handleDelete}
              >
                <MdDelete className="text-2xl text-red-600 transition-transform hover:scale-110 cursor-pointer leading-none" />
              </button>
            </div>

            {/* Total */}
            <span className='hidden md:inline text-xs md:text-sm font-semibold text-white ml-8 order-4'>{`Clientes: ${total}`}</span>
          </div>
        </div>

        {/* Tabla con scroll horizontal - SOLO DESKTOP */}
        <div className='w-full flex justify-center mt-0'>
          <div className='hidden md:block w-full max-w-[1380px] overflow-x-auto  bg-white rounded-b-lg'>
            <table className='w-full bg-white' style={{ minWidth: '1200px' }}>
              <thead className='bg-neutral-800 text-white'>
                <tr>
                  <th className='px-4 py-3 text-left text-sm font-semibold whitespace-nowrap w-[200px]'>Nombre</th>
                  <th className='px-4 py-3 text-left text-sm font-semibold whitespace-nowrap'>Comercio</th>
                  <th className='px-4 py-3 text-left text-sm font-semibold whitespace-nowrap'>Teléfono</th>
                  <th className='px-4 py-3 text-left text-sm font-semibold whitespace-nowrap'>Email</th>
                  <th className='px-4 py-3 text-left text-sm font-semibold whitespace-nowrap'>Dirección</th>
                  <th className='px-4 py-3 text-left text-sm font-semibold whitespace-nowrap'>Provincia</th>
                  <th className='px-4 py-3 text-left text-sm font-semibold whitespace-nowrap'>Ciudad</th>
                  <th className='px-4 py-3 text-left text-sm font-semibold whitespace-nowrap'>Horario</th>
                </tr>
              </thead>
              <tbody>
                {filteredClientes.map((cliente: Cliente) => {
                  const selected = selectedId === cliente.id;
                  return (
                    <tr
                      key={cliente.id}
                      className={[
                        "cursor-pointer border-t border-gray-200 transition-all duration-200",
                        selected ? "bg-gray-200 text-white border-gray-600 shadow-sm" : "bg-white",
                        !selected ? "hover:bg-gray-50" : "",
                      ].join(" ")}
                      onClick={() => setSelectedId(prev => (prev === cliente.id ? null : cliente.id))}
                    >
                      <td className={`px-4 py-2 text-sm transition-colors w-[200px] ${selected ? "bg-gray-300 font-medium" : "text-gray-900"}`}>
                        <div className="flex flex-col gap-1">
                          <span className="whitespace-nowrap">
                            {cliente.codigo != null && (
                              <span className="text-gray-500 text-xs font-mono mr-1">[{cliente.codigo}]</span>
                            )}
                            {cliente.nombre} {cliente.apellido}
                          </span>
                          {!cliente.activo && (
                            <div className="flex flex-row gap-2 items-center">
                              <span className="bg-red-100 text-red-700 text-xs font-semibold px-2 py-0.5 rounded border border-red-300 whitespace-nowrap inline-block w-fit">
                                INACTIVO
                              </span>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedId(cliente.id);
                                  setShowReactivarModal(true);
                                }}
                                className="bg-green-500 text-white text-xs font-semibold px-2 py-0.5 rounded hover:bg-green-600 transition-colors whitespace-nowrap"
                              >
                                Reactivar?
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className={`px-4 py-2 text-sm whitespace-nowrap transition-colors ${selected ? "bg-gray-300 font-medium" : "text-gray-900"}`}>
                        {cliente.nombreComercio}
                      </td>
                      <td className={`px-4 py-2 text-sm whitespace-nowrap transition-colors ${selected ? "bg-gray-300 font-medium" : "text-gray-900"}`}>
                        {cliente.telefono}
                      </td>
                      <td className={`px-4 py-2 text-sm whitespace-nowrap transition-colors ${selected ? "bg-gray-300 font-medium" : "text-gray-900"}`}>
                        {cliente.email}
                      </td>
                      <td className={`px-4 py-2 text-sm whitespace-nowrap transition-colors ${selected ? "bg-gray-300 font-medium" : "text-gray-900"}`}>
                        {cliente.direccion}
                      </td>
                      <td className={`px-4 py-2 text-sm whitespace-nowrap transition-colors ${selected ? "bg-gray-300 font-medium" : "text-gray-900"}`}>
                        {cliente.provincia}
                      </td>
                      <td className={`px-4 py-2 text-sm whitespace-nowrap transition-colors ${selected ? "bg-gray-300 font-medium" : "text-gray-900"}`}>
                        {cliente.ciudad}
                      </td>
                      <td className={`px-4 py-2 text-sm whitespace-nowrap transition-colors ${selected ? "bg-gray-300 font-medium" : "text-gray-900"
                        }`}>
                        {cliente.horarioLaboral}
                      </td>
                    </tr>
                  );
                })}

                {filteredClientes.length === 0 && (
                  <tr>
                    <td className='px-4 py-8 text-center text-sm text-gray-500' colSpan={8}>
                      No hay clientes para mostrar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>


        {/* Cards para MOBILE */}
        <div className='md:hidden w-full max-w-[1380px] px-2 space-y-3 mt-6'>
          {filteredClientes.length === 0 ? (
            <div className='px-4 py-8 text-center text-sm text-gray-500'>
              No hay clientes para mostrar.
            </div>
          ) : (
            filteredClientes.map((cliente: Cliente) => (
              <ClienteCard
                key={cliente.id}
                cliente={cliente}
                selected={selectedId === cliente.id}
                onSelect={() => setSelectedId(prev => (prev === cliente.id ? null : cliente.id))}
              />
            ))
          )}
        </div>
      </div>
      {(page > 1 || clientes.length === limit) && (
        <div className="flex justify-center items-center gap-4">
          <button
            disabled={page === 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className={`px-3 py-1 rounded cursor-pointer ${page === 1 ? 'bg-gray-400 text-gray-200 cursor-not-allowed' : 'bg-neutral-600 hover:bg-neutral-700 text-white'}`}
          >
            Anterior
          </button>
          <span className='text-black'>Página {page} de {maxPage}</span>
          <button
            disabled={page >= maxPage}

            onClick={() => setPage(p => p + 1)}
            className={`px-3 py-1 rounded cursor-pointer ${page >= maxPage ? 'bg-gray-400 text-gray-200 cursor-not-allowed' : 'bg-neutral-800 hover:bg-neutral-900 text-white'}`}
          >
            Siguiente
          </button>
        </div>
      )}


      {modalMode === 'create' && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4'>
          <RegistroClienteForm
            onSubmit={async data => {
              await addCliente({ ...data, vendedorId: vendedorId ?? data.vendedorId });
              toast.success('Cliente creado correctamente');
              setModalMode(null);
            }}
            vendedorId={vendedorId ?? 0}
            onClose={() => setModalMode(null)}
            titulo='Registrar cliente'
            textoBoton='Registrar'
            onClienteReactivado={() => {
              // React Query actualiza automáticamente
            }}
          />
        </div>
      )}

      {modalMode === 'edit' && clienteSeleccionado && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4'>
          <EditarClienteForm
            initialValues={clienteSeleccionado}
            onSubmit={async datos => {
              // Comparar campos editables para detectar cambios
              const camposAComparar = ['nombre', 'apellido', 'email', 'telefono', 'direccion', 'provincia', 'ciudad', 'nombreComercio', 'horarioLaboral', 'codigo'] as const;
              const hayCambios = camposAComparar.some(campo => {
                const valorOriginal = clienteSeleccionado[campo];
                const valorNuevo = datos[campo];
                return valorOriginal !== valorNuevo;
              });

              if (!hayCambios) {
                toast('No se realizaron cambios');
                setModalMode(null);
                return;
              }

              try {
                await editCliente(clienteSeleccionado.id, datos);
                toast.success('Cliente actualizado correctamente');
                setSelectedId(null);
              } catch (error) {
                toast.error('Error al actualizar el cliente');
              } finally {
                setModalMode(null);
              }
            }}
            onClose={() => setModalMode(null)}
            titulo='Modificar cliente'
            textoBoton='Guardar cambios'
          />
        </div>
      )}

      {showDeleteModal && clienteSeleccionado && (
        <EliminarClienteConfirmacion
          nombre={clienteSeleccionado.nombre}
          apellido={clienteSeleccionado.apellido}
          mensajeAdvertencia={mensajeAdvertencia}
          onConfirm={async () => {
            try {
              await deleteCliente(clienteSeleccionado.id);
              // Si la página actual queda vacía y no es la primera, volver a la anterior

              if (clientes.length === 1 && page > 1) {
                setPage(page - 1);
              }
              toast.success('Cliente eliminado correctamente');
              setSelectedId(null);
            } catch (error) {
              toast.error('Error al eliminar el cliente');
            } finally {
              setShowDeleteModal(false);
              setMensajeAdvertencia('');
            }
          }}
          onCancel={() => {
            setShowDeleteModal(false);
            setMensajeAdvertencia('');
          }}
        />
      )}

      {/* Modal de confirmación para reactivar */}
      {showReactivarModal && clienteSeleccionado && (
        <ModalConfirmacion
          tipo="confirmacion"
          titulo="Reactivar Cliente"
          mensaje={`¿Está seguro que desea reactivar a ${clienteSeleccionado.nombre} ${clienteSeleccionado.apellido}?`}
          onConfirmar={confirmarReactivacion}
          onCancelar={() => setShowReactivarModal(false)}
        />
      )}

      {/* Modal de éxito */}
      {showExitoModal && (
        <ModalConfirmacion
          tipo="exito"
          titulo="¡Cliente Reactivado!"
          mensaje={mensajeExito}
          textoConfirmar="Aceptar"
          onConfirmar={() => setShowExitoModal(false)}
          onCancelar={() => setShowExitoModal(false)}
        />
      )}
    </div>
  );
}

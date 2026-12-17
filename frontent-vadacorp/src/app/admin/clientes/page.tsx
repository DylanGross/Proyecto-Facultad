"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAuthGuard } from "@/hooks/auth/useAuthGuard";
import { Cliente } from "@/types/Cliente";
import Header from "@/components/layout/Header";
import Spinner from "@/components/ui/Spinner";
import BotonVolver from "@/components/layout/BotonVolver";
import { FaEdit } from "react-icons/fa";
import { MdDelete } from "react-icons/md";
import { IoMdAddCircle } from "react-icons/io";
import { IoFilterSharp } from "react-icons/io5";
import { MdCheckCircle } from "react-icons/md";
import RegistroClienteForm from "@/components/cliente/RegistroClienteForm";
import EditarClienteForm from "@/components/cliente/EditarClienteForm";
import EliminarClienteConfirmacion from "@/components/cliente/EliminarClienteConfirmacion";
import ModalConfirmacion from "@/components/ui/ModalConfirmacion";
import FiltrosClientes from '@/components/cliente/FiltrosClientes';
import ClienteCard from '@/components/cliente/ClienteCard';
import { useClientes, ClientesFilters } from "@/hooks/cliente/useClientes";
import { useAddCliente } from "@/hooks/cliente/useAddCliente";
import { useEditCliente } from "@/hooks/cliente/useEditCliente";
import { useDelCliente } from "@/hooks/cliente/useDelCliente";
import { useReactivarCliente } from "@/hooks/cliente/useReactivarCliente";
import { useVendedor } from "@/hooks/vendedor/useVendedor";
import { useValidarEliminarCliente } from "@/hooks/cliente/useValidarEliminarCliente";
import toast from "react-hot-toast";
import { useConfigStore } from "@/stores/configStore";

export default function Clientes() {
    // Proteger la ruta: solo admins pueden acceder
    const { user} = useAuthGuard("administrador");

      const { itemsPerPage: limit } = useConfigStore(user?.id);


    const [filtros, setFiltros] = useState<ClientesFilters>({});
    const [showFiltrosModal, setShowFiltrosModal] = useState(false);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
            setPage(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    const { clientes, total, refetch: refetchClientes, loading: isLoading } = useClientes(
        { ...filtros, ...(debouncedSearch ? { nombre: debouncedSearch } : {}) },
        { page, limit }
    );


    const maxPage = Math.max(1, Math.ceil(total / limit));

    const { vendedores: vendedoresData } = useVendedor();
    const vendedores = vendedoresData.map(v => ({ value: String(v.id), label: `${v.nombre} ${v.apellido}` }));

    

    const { addCliente } = useAddCliente();
    const { editCliente } = useEditCliente();
    const { deleteCliente } = useDelCliente();
    const { reactivarCliente } = useReactivarCliente();
    const { validarEliminacion } = useValidarEliminarCliente();

    const [modalOpen, setModalOpen] = useState(false);
    const [clienteSeleccionado, setClienteSeleccionado] = useState<Cliente | null>(null);
    const [showEliminarModal, setShowEliminarModal] = useState(false);
    const [clienteAEliminar, setClienteAEliminar] = useState<Cliente | null>(null);
    const [selectedRow, setSelectedRow] = useState<number | null>(null);
    const [mostrarInactivos, setMostrarInactivos] = useState(false);
    const [mensajeAdvertencia, setMensajeAdvertencia] = useState<string>('');
    
    // Estados para reactivación
    const [showReactivarModal, setShowReactivarModal] = useState(false);
    const [showExitoModal, setShowExitoModal] = useState(false);
    const [mensajeExito, setMensajeExito] = useState("");

    
    // Obtener clientes inactivos
    const { clientes: clientesInactivos } = useClientes(
        { estado: 'inactivos' },
        {},
        { enabled: mostrarInactivos }
    );

    function normalize(str: string) {
        return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
    }

    const clientesMostrados = mostrarInactivos ? clientesInactivos : clientes;

    const filteredClientes = useMemo(() => {
        if (!mostrarInactivos) return clientesMostrados;
        const criterio = normalize(search.toLowerCase());
        if (!criterio) return clientesMostrados;
        return clientesMostrados.filter((cliente: Cliente) => {
            const nombreCompleto = normalize(`${cliente.nombre} ${cliente.apellido}`.toLowerCase());
            const comercio = normalize(cliente.nombreComercio?.toLowerCase() ?? '');
            const codigo = cliente.codigo?.toString() ?? '';
            return nombreCompleto.includes(criterio) || comercio.includes(criterio) || codigo.includes(criterio);
        });
    }, [clientesMostrados, search, mostrarInactivos]);

    const handleAñadir = () => {
        setClienteSeleccionado(null);
        setModalOpen(true);
    };

    const handleEditar = () => {
        if (selectedRow !== null) {
            const cliente = filteredClientes.find((c: Cliente) => c.id === selectedRow);
            if (cliente) {
                if (!cliente.activo) {
                    toast.error('No se puede editar un cliente inactivo');
                    return;
                }
                setClienteSeleccionado(cliente);
                setModalOpen(true);
            }
        }
    };

    const handleEliminar = async () => {
        if (selectedRow !== null) {
            const cliente = filteredClientes.find((c: Cliente) => c.id === selectedRow);
            if (cliente) {
                // Verificar si el cliente está inactivo
                if (!cliente.activo) {
                    toast.error('No se puede eliminar un cliente inactivo');
                    return;
                }
                
                // Validar si tiene visitas pendientes
                const { puedeEliminar, tieneVisitasPendientes, mensaje } = await validarEliminacion(cliente.id);
                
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
                
                setClienteAEliminar(cliente);
                setShowEliminarModal(true);
            }
        }
    };

    const confirmarReactivacion = async () => {
        if (selectedRow !== null) {
            const cliente = filteredClientes.find((c: Cliente) => c.id === selectedRow);
            if (cliente) {
                try {
                    await reactivarCliente({ clienteId: cliente.id });
                    setShowReactivarModal(false);
                    setMensajeExito(`Cliente ${cliente.nombre} ${cliente.apellido} reactivado exitosamente`);
                    setShowExitoModal(true);
                    setSelectedRow(null);
                    // React Query actualiza automáticamente con invalidateQueries
                } catch (error) {
                    toast.error("Error al reactivar el cliente");
                    console.error(error);
                }
            }
        }
    };

    return isLoading ? (
        <Spinner />
    ) : (
        <div className="min-h-screen bg-linear-to-b from-gray-50 to-gray-200 flex flex-col gap-0">
            <Header title="Clientes" />
            <BotonVolver />

            <div className="flex flex-col gap-0 items-center mt-[100px] md:mt-5 mb-20">
                <div className="w-full max-w-[1400px] flex justify-center bg-neutral-700 md:rounded-t-lg">
                    <div className="bg-neutral-700/95 rounded-b-lg flex flex-col md:flex-row md:flex-nowrap items-center justify-between px-2 py-2 md:px-8 md:py-4 gap-2 md:gap-0 z-30 fixed top-16 left-0 right-0 w-full md:static md:top-0 md:left-auto md:right-auto md:w-auto" style={{ maxWidth: '1400px' }}>

                        {/* Primera fila en mobile: Filtro + Botones de acción */}
                        <div className="flex w-full md:w-auto gap-2 md:gap-8 items-center justify-between md:justify-start order-1 md:order-1">
                            <button onClick={() => setShowFiltrosModal(prev => !prev)}>
                                <IoFilterSharp className="text-2xl md:text-3xl text-white transition-transform hover:scale-110 cursor-pointer leading-none" />
                            </button>
                            {showFiltrosModal && (
                                <FiltrosClientes
                                    open={showFiltrosModal}
                                    onConfirm={filtrosSeleccionados => {
                                        setFiltros(filtrosSeleccionados);
                                        setPage(1); // Resetear a página 1 cuando cambian los filtros
                                    }}
                                    onClose={() => setShowFiltrosModal(false)}
                                    initialProvincia={filtros.provincia || ''}
                                    initialCiudad={filtros.ciudad || ''}
                                    initialHorario={filtros.horario || ''}
                                    initialVendedorId={filtros.vendedorId ?? undefined}
                                    initialEstado={filtros.estado || 'activos'}
                                    isAdmin={true}
                                />
                            )}
                            
                            {/* Botones de acción - en desktop van después del buscador */}
                            <div className="flex md:hidden gap-2 items-center">
                                <button onClick={handleAñadir} className="bg-white text-black rounded-full p-3 md:p-2 shadow hover:bg-gray-200 flex items-center justify-center text-xl md:text-2xl" title="Añadir cliente">
                                    <IoMdAddCircle className="text-xl md:text-2xl text-black transition-transform hover:scale-110 cursor-pointer align-middle leading-none" />
                                </button>
                                <button onClick={handleEditar} className={`bg-white text-black rounded-full p-3 md:p-2 shadow hover:bg-gray-200 flex items-center justify-center text-xl md:text-2xl ${selectedRow === null ? 'opacity-50 cursor-not-allowed' : ''}`} title="Editar" disabled={selectedRow === null}>
                                    <FaEdit className="text-xl md:text-2xl text-black transition-transform hover:scale-110 cursor-pointer align-middle leading-none" />
                                </button>
                                <button onClick={handleEliminar} className={`bg-white text-black rounded-full p-3 md:p-2 shadow hover:bg-gray-200 flex items-center justify-center text-xl md:text-2xl ${selectedRow === null ? 'opacity-50 cursor-not-allowed' : ''}`} title="Eliminar" disabled={selectedRow === null}>
                                    <MdDelete className="text-xl md:text-2xl text-red-600 transition-transform hover:scale-110 cursor-pointer align-middle leading-none" />
                                </button>
                            </div>
                        </div>
                        
                        {/* Buscador */}
                        <input
                            type="text"
                            placeholder="Buscar"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="bg-white text-black px-4 py-2 md:py-1 rounded w-full md:w-[500px] md:mx-4 border border-gray-300 text-sm md:text-base order-2 md:order-2"
                        />
                        
                        {/* Botones de acción - en desktop después del buscador */}
                        <div className="hidden md:flex gap-4 items-center order-3">
                            <button onClick={handleAñadir} className="bg-white text-black rounded-full p-2 shadow hover:bg-gray-200 flex items-center justify-center" title="Añadir cliente">
                                <IoMdAddCircle className="text-2xl text-black transition-transform hover:scale-110 cursor-pointer align-middle leading-none" />
                            </button>
                            <button onClick={handleEditar} className={`bg-white text-black rounded-full p-2 shadow hover:bg-gray-200 flex items-center justify-center ${selectedRow === null ? 'opacity-50 cursor-not-allowed' : ''}`} title="Editar" disabled={selectedRow === null}>
                                <FaEdit className="text-2xl text-black transition-transform hover:scale-110 cursor-pointer align-middle leading-none" />
                            </button>
                            <button onClick={handleEliminar} className={`bg-white text-black rounded-full p-2 shadow hover:bg-gray-200 flex items-center justify-center ${selectedRow === null ? 'opacity-50 cursor-not-allowed' : ''}`} title="Eliminar" disabled={selectedRow === null}>
                                <MdDelete className="text-2xl text-red-600 transition-transform hover:scale-110 cursor-pointer align-middle leading-none" />
                            </button>
                        </div>
                        
                        {/* Total - siempre al final */}
                        <span className='hidden md:inline text-xs md:text-sm font-semibold text-white ml-8 order-4'>
                            {mostrarInactivos ? `Inactivos: ${clientesInactivos.length}` : `Clientes: ${total}`}
                        </span>
                        
                    </div>
                    
                </div>

                {/* Tabla - SOLO DESKTOP */}
                <div className="w-full flex justify-center mt-20 md:mt-0">
                    <div className="hidden md:block w-full max-w-[1400px] overflow-x-auto border border-gray-300 border-t-0 rounded-b-lg bg-white">
                        <table className="min-w-full">
                            <thead className="bg-neutral-800 text-white">
                                <tr>
                                    <th className="px-4 py-2 text-left text-sm font-semibold w-[200px]">Nombre</th>
                                    <th className="px-4 py-2 text-left text-sm font-semibold">Comercio</th>
                                    <th className="px-4 py-2 text-left text-sm font-semibold">Vendedor</th>
                                    <th className="px-4 py-2 text-left text-sm font-semibold">Teléfono</th>
                                    <th className="px-4 py-2 text-left text-sm font-semibold">Email</th>
                                    <th className="px-4 py-2 text-left text-sm font-semibold">Dirección</th>
                                    <th className="px-4 py-2 text-left text-sm font-semibold">Provincia</th>
                                    <th className="px-4 py-2 text-left text-sm font-semibold">Ciudad</th>
                                    <th className="px-4 py-2 text-left text-sm font-semibold">Horario</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredClientes.map((cliente: Cliente) => {
                                    const selected = selectedRow === cliente.id;
                                    return (
                                        <tr
                                            key={cliente.id}
                                            className={`border-t border-gray-200 cursor-pointer ${selected ? 'bg-gray-300' : 'bg-white hover:bg-gray-50'}`}
                                            onClick={() => setSelectedRow(prev => (prev === cliente.id ? null : cliente.id))}
                                        >
                                            <td className="px-4 py-2 text-sm text-gray-900 w-[200px]">
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="whitespace-nowrap">
                                                        {cliente.codigo != null && (
                                                            <span className="text-gray-500 text-xs font-mono mr-1">[{cliente.codigo}]</span>
                                                        )}
                                                        {cliente.nombre} {cliente.apellido}
                                                    </span>
                                                    {!cliente.activo && (
                                                        <div className="flex items-center gap-2">
                                                            <span className="bg-red-100 text-red-700 text-xs font-semibold px-2 py-0.5 rounded border border-red-300 whitespace-nowrap inline-block">
                                                                INACTIVO
                                                            </span>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setSelectedRow(cliente.id);
                                                                    setShowReactivarModal(true);
                                                                }}
                                                                className="bg-green-500 hover:bg-green-600 text-white text-xs font-semibold px-2 py-0.5 rounded transition-colors"
                                                            >
                                                                Reactivar?
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-2 text-sm text-gray-900 whitespace-nowrap">
                                                {cliente.nombreComercio}
                                            </td>
                                            <td className="px-4 py-2 text-sm text-gray-900 whitespace-nowrap">
                                                {vendedores.find(v => v.value === String(cliente.vendedorId))?.label || cliente.vendedorId}
                                            </td>
                                            <td className="px-4 py-2 text-sm text-gray-900 whitespace-nowrap">
                                                {cliente.telefono}
                                            </td>
                                            <td className="px-4 py-2 text-sm text-gray-900 whitespace-nowrap">
                                                {cliente.email}
                                            </td>
                                            <td className="px-4 py-2 text-sm text-gray-900 whitespace-nowrap">
                                                {cliente.direccion}
                                            </td>
                                            <td className="px-4 py-2 text-sm text-gray-900 whitespace-nowrap">
                                                {cliente.provincia}
                                            </td>
                                            <td className="px-4 py-2 text-sm text-gray-900 whitespace-nowrap">
                                                {cliente.ciudad}
                                            </td>
                                            <td className="px-4 py-2 text-sm text-gray-900 whitespace-nowrap">
                                                {cliente.horarioLaboral}
                                            </td>
                                        </tr>
                                    );
                                })}

                                {filteredClientes.length === 0 && (
                                    <tr>
                                        <td className='px-4 py-8 text-center text-sm text-gray-500' colSpan={9}>
                                            No hay clientes para mostrar.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Cards para MOBILE */}
                <div className='md:hidden w-full max-w-[1400px] px-4 space-y-3 mt-2'>
                    {filteredClientes.length === 0 ? (
                        <div className='px-4 py-8 text-center text-sm text-gray-500'>
                            No hay clientes para mostrar.
                        </div>
                    ) : (
                        filteredClientes.map((cliente: Cliente) => (
                            <ClienteCard
                                key={cliente.id}
                                cliente={cliente}
                                selected={selectedRow === cliente.id}
                                onSelect={() => setSelectedRow(prev => (prev === cliente.id ? null : cliente.id))}
                            />
                        ))
                    )}
                </div>

                {/* Controles de paginación */}
                {!mostrarInactivos && (page > 1 || clientes.length === limit) && (
                    <div className="flex justify-center items-center gap-4 mt-4">
                        <button
                            disabled={page === 1}
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            className={`px-4 py-2 rounded cursor-pointer ${page === 1
                                    ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                                    : 'bg-neutral-600 hover:bg-neutral-700 text-white'
                                }`}
                        >
                            Anterior
                        </button>
                        <span className='text-black '>
                            Página {page} de {maxPage}
                        </span>
                        <button
                            disabled={page >= maxPage}
                            onClick={() => setPage(p => p + 1)}
                            className={`px-4 py-2 rounded cursor-pointer ${page >= maxPage
                                    ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                                    : 'bg-neutral-800 hover:bg-neutral-900 text-white'
                                }`}
                        >
                            Siguiente
                        </button>
                    </div>
                )}
            </div>

            {modalOpen && !clienteSeleccionado && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
                    <RegistroClienteForm
                        onSubmit={async (data) => {
                            await addCliente(data);
                            toast.success("Cliente creado correctamente");
                            setModalOpen(false);
                        }}
                        vendedorId={0}
                        onClose={() => setModalOpen(false)}
                        titulo="Registrar cliente"
                        textoBoton="Registrar"
                        onClienteReactivado={() => {
                            // React Query actualiza automáticamente
                        }}
                    />
                </div>
            )}
            {modalOpen && clienteSeleccionado && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
                    <EditarClienteForm
                        initialValues={clienteSeleccionado}
                        onSubmit={async (data: Partial<Cliente>) => {
                            try {
                                await editCliente(clienteSeleccionado.id, data);
                                toast.success("Cliente actualizado correctamente");
                            } catch {
                                toast.error("Error al actualizar el cliente");
                            } finally {
                                setModalOpen(false);
                            }
                        }}
                        onClose={() => setModalOpen(false)}
                        titulo="Modificar cliente"
                        textoBoton="Guardar cambios"
                    />
                </div>
            )}
            {showEliminarModal && clienteAEliminar && (
                <EliminarClienteConfirmacion
                    nombre={clienteAEliminar.nombre}
                    apellido={clienteAEliminar.apellido}
                    mensajeAdvertencia={mensajeAdvertencia}
                    onConfirm={async () => {
                        try {
                            await deleteCliente(clienteAEliminar.id);
                            // React Query automáticamente actualiza con invalidateQueries
                            toast.success("Cliente eliminado correctamente");
                        } catch (error) {
                            console.error("Error al eliminar:", error);
                            toast.error("Error al eliminar el cliente");
                        } finally {
                            setShowEliminarModal(false);
                            setClienteAEliminar(null);
                            setMensajeAdvertencia('');
                        }
                    }}
                    onCancel={() => {
                        setShowEliminarModal(false);
                        setClienteAEliminar(null);
                        setMensajeAdvertencia('');
                    }}
                />
            )}

            {/* Modal de confirmación para reactivar */}
            {showReactivarModal && selectedRow !== null && (
                <ModalConfirmacion
                    tipo="confirmacion"
                    titulo="Reactivar Cliente"
                    mensaje={`¿Está seguro que desea reactivar este cliente?`}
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

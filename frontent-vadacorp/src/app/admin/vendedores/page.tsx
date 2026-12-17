'use client';

import React, { useState } from 'react';
import EditarUsuarioForm from "@/components/usuario/EditarUsuarioForm";
import { toast } from 'react-hot-toast';

import type { Admin } from "@/types/Admin";

import { IoMdAddCircle } from "react-icons/io";
import { IoReturnUpBack, IoFilterSharp } from "react-icons/io5";

import Spinner from '@/components/ui/Spinner';

import Navegador from '@/components/layout/Navegador';
import VendedorCard from '@/components/vendedor/VendedorCard';
import Header from '@/components/layout/Header';
import EliminarVendedorConfirmacion from '@/components/vendedor/EliminarVendedorConfirmacion';
import RegistroUsuarioForm from '@/components/usuario/RegistroUsuarioForm';
import FiltrosVendedores from '@/components/vendedor/FiltrosVendedores';
import ModalConfirmacion from '@/components/ui/ModalConfirmacion';

import { useVendedor } from "@/hooks/vendedor/useVendedor";
import { useEditVendedor } from "@/hooks/vendedor/useEditVendedor";
import { useDelVendedor } from '@/hooks/vendedor/useDelVendedor';
import { useAddVendedor } from '@/hooks/vendedor/useAddVendedor';
import { useVendedoresInactivos } from '@/hooks/vendedor/useVendedoresInactivos';
import { useAuthGuard } from '@/hooks/auth/useAuthGuard';

export default function Vendedores() {
    useAuthGuard('administrador');

    const { vendedores, refetch: refetchVendedores, isLoading } = useVendedor();
    const [vendedoresInactivos, setVendedoresInactivos, refetchVendedoresInactivos, reactivarVendedor] = useVendedoresInactivos();
    const { addVendedor } = useAddVendedor();
    const { editVendedor, loading, error } = useEditVendedor();
    const { deleteVendedor } = useDelVendedor();

    const [vendedorAEliminar, setVendedorAEliminar] = useState<Admin | null>(null);
    const [showEliminarModal, setShowEliminarModal] = useState(false);
    const [showFiltrosModal, setShowFiltrosModal] = useState(false);
    const [estadoFiltro, setEstadoFiltro] = useState<string>('activos');

    const [modalOpen, setModalOpen] = useState(false);
    const [vendedorSeleccionado, setVendedorSeleccionado] = useState<Admin | null>(null);
    const [search, setSearch] = useState("");

    // Estados para reactivación
    const [showReactivarModal, setShowReactivarModal] = useState(false);
    const [vendedorAReactivar, setVendedorAReactivar] = useState<Admin | null>(null);
    const [showExitoModal, setShowExitoModal] = useState(false);
    const [mensajeExito, setMensajeExito] = useState("");

    // Usar la lista correcta según el estado
    const vendedoresMostrados = estadoFiltro === 'inactivos' ? vendedoresInactivos : vendedores;

    const filteredVendedores = vendedoresMostrados.filter(vendedor =>
        (vendedor.nombre?.toLowerCase() || '').includes(search.toLowerCase()) ||
        (vendedor.apellido?.toLowerCase() || '').includes(search.toLowerCase())
    );

    const handleAñadir = () => {
        setVendedorSeleccionado(null);
        setModalOpen(true);
    };

    const handleEditar = (vendedor: Admin) => {
        setVendedorSeleccionado(vendedor);
        setModalOpen(true);
    };
    const handleEliminar = (vendedor: Admin) => {
        setVendedorAEliminar(vendedor);
        setShowEliminarModal(true);
    };

    const confirmarReactivacion = async () => {
        if (vendedorAReactivar && vendedorAReactivar.id) {
            try {
                await reactivarVendedor(vendedorAReactivar.id);
                setShowReactivarModal(false);
                setMensajeExito(`Vendedor ${vendedorAReactivar.nombre} ${vendedorAReactivar.apellido} reactivado exitosamente`);
                setShowExitoModal(true);
                setVendedorAReactivar(null);
                await refetchVendedores();
                await refetchVendedoresInactivos();
            } catch (error) {
                toast.error("Error al reactivar el vendedor");
                console.error(error);
            }
        }
    };

    return isLoading ? (
        <Spinner />
    ) : (
    <div className="min-h-screen bg-linear-to-b from-white to-gray-200 pt-16">
    <Header title="Vendedores" />

    <div className="flex md:flex-row items-center justify-between mt-4 gap-3 md:gap-5 px-4 max-w-7xl mx-auto">
        <div className="shrink-0 md:order-1">
            <button
                className="bg-neutral-800 text-black px-2 py-2 rounded cursor-pointer hover:bg-neutral-600 transition text-sm flex justify-center"
                style={{ minWidth: 'unset', maxWidth: '60px' }}
                onClick={() => window.history.back()}
            >
                <IoReturnUpBack className="inline text-white text-2xl font-bold" />
            </button>
        </div>
        <div className="flex items-center gap-3 md:gap-5 w-full md:flex-1 md:justify-center md:order-2">
            <button onClick={() => setShowFiltrosModal(prev => !prev)}>
                <IoFilterSharp className="text-2xl md:text-3xl text-black transition-transform hover:scale-110 cursor-pointer leading-none" />
            </button>
            {showFiltrosModal && (
                <FiltrosVendedores
                    open={showFiltrosModal}
                    onConfirm={filtrosSeleccionados => {
                        setEstadoFiltro(filtrosSeleccionados.estado || 'activos');
                    }}
                    onClose={() => setShowFiltrosModal(false)}
                    initialEstado={estadoFiltro}
                />
            )}
            <div className="flex-1 md:flex-none md:w-auto">
                <Navegador onChange={setSearch} placeholder='Buscar vendedor...' />
            </div>
            <IoMdAddCircle onClick={handleAñadir} className='text-3xl text-black transition-transform hover:scale-110 cursor-pointer align-middle leading-none shrink-0' />
        </div>
        <div className="hidden md:block w-[60px] shrink-0 md:order-3"></div>
    </div>
    <div className="flex flex-col md:flex-row md:flex-wrap items-center justify-center gap-6 mt-4 p-4">
        {filteredVendedores.map(vendedor => (
            <VendedorCard
                key={vendedor.id}
                vendedor={vendedor}
                onEdit={() => handleEditar(vendedor)}
                onDelete={() => handleEliminar(vendedor)}
                onReactivar={vendedor.activo === false ? () => {
                    setVendedorAReactivar(vendedor);
                    setShowReactivarModal(true);
                } : undefined}
            />
        ))}
    </div>
    {
        modalOpen && !vendedorSeleccionado && (
            <div className="fixed inset-0 flex items-center justify-center z-50">
                <RegistroUsuarioForm
                    onSubmit={async (data) => {

                        try {
                            const vendedorData = {
                                nombre: data.nombre,
                                apellido: data.apellido,
                                telefono: data.telefono,
                                direccion: data.direccion,
                                usuario: {
                                    mail: data.mail,
                                    contraseña: data.contraseña,
                                    rol: data.rol
                                },
                            };
                            await addVendedor(vendedorData);
                            await refetchVendedores();
                            toast.success("Vendedor creado correctamente");
                        } catch {
                            toast.error("Error al crear el vendedor");
                        } finally {
                            setModalOpen(false);
                        }
                    }}
                    onClose={() => setModalOpen(false)}
                    titulo="Registrar vendedor"
                    textoBoton="Registrar"
                    roles={['vendedor']}

                />
            </div>
        )
    }

    {
        modalOpen && vendedorSeleccionado && (
            <div className="fixed inset-0  flex items-center justify-center z-50 ">
                <EditarUsuarioForm
                    initialValues={vendedorSeleccionado}
                    onSubmit={async (data) => {

                        try {
                            const body: Partial<Admin> = {
                                nombre: data.nombre,
                                apellido: data.apellido,
                                telefono: data.telefono,
                                direccion: data.direccion,
                            };

                            // Agregar usuario solo si hay cambios en mail o contraseña
                            if (data.mail || (data.contraseña && data.contraseña.trim())) {
                                body.usuario = {};
                                if (data.mail) body.usuario.mail = data.mail;
                                if (data.contraseña && data.contraseña.trim()) body.usuario.contraseña = data.contraseña;
                            }

                            await editVendedor({ id: data.id!, data: body });
                            await refetchVendedores();
                            toast.success("Vendedor actualizado correctamente");
                        } catch {
                            toast.error("Error al actualizar el vendedor");
                        } finally {
                            setModalOpen(false);
                        }
                    }}
                    onClose={() => setModalOpen(false)}
                    titulo="Modificar vendedor"
                    textoBoton="Guardar cambios"
                />
            </div>
        )
    }

    {
        showEliminarModal && vendedorAEliminar && (
            <EliminarVendedorConfirmacion
                nombre={vendedorAEliminar.nombre}
                apellido={vendedorAEliminar.apellido}
                onConfirm={async () => {
                    if (!vendedorAEliminar.id) {
                        toast.error("ID de vendedor no válido");
                        return;
                    }
                    try {
                        await deleteVendedor(vendedorAEliminar.id);
                        // Actualizá la lista de vendedors
                        await refetchVendedores();
                        await refetchVendedoresInactivos();
                        toast.success("Vendedor eliminado correctamente");
                    } catch (err) {
                        console.error("Error al eliminar:", err); // <-- Agregá esto

                        toast.error("Error al eliminar el vendedor");
                    } finally {
                        setShowEliminarModal(false);
                        setVendedorAEliminar(null);
                    }
                }}
                onCancel={() => {
                    setShowEliminarModal(false);
                    setVendedorAEliminar(null);
                }}
                loading={loading}
                error={error || undefined}
            />
        )
    }

    {
        showReactivarModal && vendedorAReactivar && (
            <ModalConfirmacion
                titulo="Reactivar Vendedor"
                mensaje={`¿Está seguro que desea reactivar al vendedor ${vendedorAReactivar.nombre} ${vendedorAReactivar.apellido}?`}
                onConfirmar={confirmarReactivacion}
                onCancelar={() => {
                    setShowReactivarModal(false);
                    setVendedorAReactivar(null);
                }}
            />
        )
    }

    {
        showExitoModal && (
            <ModalConfirmacion
                titulo="Éxito"
                mensaje={mensajeExito}
                tipo="exito"
                textoConfirmar="Aceptar"
                onConfirmar={() => setShowExitoModal(false)}
                onCancelar={() => setShowExitoModal(false)}
            />
        )
    }

    </div>
    );
}

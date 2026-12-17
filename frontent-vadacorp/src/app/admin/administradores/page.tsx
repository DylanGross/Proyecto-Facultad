'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import EditarUsuarioForm from "@/components/usuario/EditarUsuarioForm";
import { toast } from 'react-hot-toast';

import type { Admin } from "@/types/Admin";

import { IoMdAddCircle } from "react-icons/io";
import { IoReturnUpBack, IoFilterSharp } from "react-icons/io5";

import Navegador from '@/components/layout/Navegador';
import Spinner from '@/components/ui/Spinner';
import AdminCard from '@/components/admin/AdminCard';
import Header from '@/components/layout/Header';
import EliminarAdminConfirmacion from '@/components/admin/EliminarAdminConfirmacion';
import RegistroUsuarioForm from '@/components/usuario/RegistroUsuarioForm';
import FiltrosAdministradores from '@/components/admin/FiltrosAdministradores';
import ModalConfirmacion from '@/components/ui/ModalConfirmacion';

import { useAdmins } from "@/hooks/admin/useAdmins";
import { useEditAdmin } from "@/hooks/admin/useEditAdmin";
import { useDelAdmin } from '@/hooks/admin/useDelAdmin';
import { useAddAdmin } from '@/hooks/admin/useAddAdmin';
import { useAdministradoresInactivos } from '@/hooks/admin/useAdministradoresInactivos';
import { useAuthGuard } from '@/hooks/auth/useAuthGuard';


export default function Administradores() {
    useAuthGuard('administrador');
    const router = useRouter();

    // PÁGINA DESHABILITADA - Cliente no necesita gestionar administradores
    useEffect(() => {
        router.push('/admin');
    }, [router]);

    const { administradores: admins, refetch: refetchAdmins, isLoading } = useAdmins();
    const { administradores: administradoresInactivos, refetch: refetchAdministradoresInactivos, reactivarAdministrador } = useAdministradoresInactivos();
    const { addAdmin } = useAddAdmin();
    const { editAdmin, loading, error } = useEditAdmin();
    const { deleteAdmin } = useDelAdmin();

    const [adminAEliminar, setAdminAEliminar] = useState<Admin | null>(null);
    const [showEliminarModal, setShowEliminarModal] = useState(false);
    const [showFiltrosModal, setShowFiltrosModal] = useState(false);
    const [estadoFiltro, setEstadoFiltro] = useState<string>('activos');

    const [modalOpen, setModalOpen] = useState(false);
    const [adminSeleccionado, setAdminSeleccionado] = useState<Admin | null>(null);
    const [search, setSearch] = useState("");

    // Estados para reactivación
    const [showReactivarModal, setShowReactivarModal] = useState(false);
    const [adminAReactivar, setAdminAReactivar] = useState<Admin | null>(null);
    const [showExitoModal, setShowExitoModal] = useState(false);
    const [mensajeExito, setMensajeExito] = useState("");

    // Usar la lista correcta según el estado
    const adminsMostrados = estadoFiltro === 'inactivos' ? administradoresInactivos : admins;

    const filteredAdmins = adminsMostrados.filter(admin =>
        (admin.nombre?.toLowerCase() || '').includes(search.toLowerCase()) ||
        (admin.apellido?.toLowerCase() || '').includes(search.toLowerCase())
    );

    const handleAñadir = () => {
        setAdminSeleccionado(null);
        setModalOpen(true);
    };

    const handleEditar = (admin: Admin) => {
        setAdminSeleccionado(admin);
        setModalOpen(true);
    };
    const handleEliminar = (admin: Admin) => {
        setAdminAEliminar(admin);
        setShowEliminarModal(true);
    };

    const confirmarReactivacion = async () => {
        if (adminAReactivar && adminAReactivar.id) {
            try {
                await reactivarAdministrador(adminAReactivar.id);
                setShowReactivarModal(false);
                setMensajeExito(`Administrador ${adminAReactivar.nombre} ${adminAReactivar.apellido} reactivado exitosamente`);
                setShowExitoModal(true);
                setAdminAReactivar(null);
                await refetchAdmins();
                await refetchAdministradoresInactivos();
            } catch (error) {
                toast.error("Error al reactivar el administrador");
                console.error(error);
            }
        }
    };

    return isLoading ? (
        <Spinner />
    ) : (
    <div className="min-h-screen bg-linear-to-b from-white to-gray-200 pt-16">
            <Header title="Administradores" />

            <div className="flex  md:flex-row items-center justify-between mt-4 gap-3 md:gap-5 px-4 max-w-7xl mx-auto">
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
                        <FiltrosAdministradores
                            open={showFiltrosModal}
                            onConfirm={filtrosSeleccionados => {
                                setEstadoFiltro(filtrosSeleccionados.estado || 'activos');
                            }}
                            onClose={() => setShowFiltrosModal(false)}
                            initialEstado={estadoFiltro}
                        />
                    )}
                    <div className="flex-1 md:flex-none md:w-auto">
                        <Navegador onChange={setSearch} placeholder='Buscar administrador...' />
                    </div>
                    <IoMdAddCircle onClick={handleAñadir} className='text-3xl text-black transition-transform hover:scale-110 cursor-pointer align-middle leading-none shrink-0' />
                </div>
                <div className="hidden md:block w-[60px] shrink-0 md:order-3"></div> 
            </div>
            <div className="flex flex-col md:flex-row md:flex-wrap items-center justify-center gap-6 mt-4 p-4">
                {filteredAdmins.map(admin => (
                    <AdminCard 
                        key={admin.id} 
                        admin={admin} 
                        onEdit={() => handleEditar(admin)} 
                        onDelete={() => handleEliminar(admin)}
                        onReactivar={admin.activo === false ? () => {
                            setAdminAReactivar(admin);
                            setShowReactivarModal(true);
                        } : undefined}
                    />
                ))}
            </div>
            {modalOpen && !adminSeleccionado && (
                <div className="fixed inset-0 flex items-center justify-center z-50">
                    <RegistroUsuarioForm
                        onSubmit={async (data) => {

                            try {
                                const adminData = {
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
                                await addAdmin(adminData);
                                await refetchAdmins();
                                toast.success("Administrador creado correctamente");
                            } catch {
                                toast.error("Error al crear el administrador");
                            } finally {
                                setModalOpen(false);
                            }
                        }}
                        onClose={() => setModalOpen(false)}
                        titulo="Registrar administrador"
                        textoBoton="Registrar"
                        roles={['administrador']} 

                    />
                </div>
            )}

            {modalOpen && adminSeleccionado && (
                <div className="fixed inset-0  flex items-center justify-center z-50 ">
                    <EditarUsuarioForm
                        initialValues={adminSeleccionado}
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

                                await editAdmin({ id: data.id!, data: body });
                                // Actualiza la lista de admins
                                await refetchAdmins();
                                toast.success("Administrador actualizado correctamente");
                            } catch {
                                toast.error("Error al actualizar el administrador");
                            } finally {
                                setModalOpen(false);
                            }
                        }}
                        onClose={() => setModalOpen(false)}
                        titulo="Modificar administrador"
                        textoBoton="Guardar cambios"
                    />
                </div>
            )}
            {showEliminarModal && adminAEliminar && (
                <EliminarAdminConfirmacion
                    nombre={adminAEliminar.nombre}
                    apellido={adminAEliminar.apellido}
                    onConfirm={async () => {
                        if (!adminAEliminar.id) {
                            toast.error("ID de administrador no válido");
                            return;
                        }
                        try {
                            await deleteAdmin(adminAEliminar.id);
                            // Actualizá la lista de admins
                            await refetchAdmins();
                            await refetchAdministradoresInactivos();
                            toast.success("Administrador eliminado correctamente");
                        } catch (err) {
                            console.error("Error al eliminar:", err); // <-- Agregá esto

                            toast.error("Error al eliminar el administrador");
                        } finally {
                            setShowEliminarModal(false);
                            setAdminAEliminar(null);
                        }
                    }}
                    onCancel={() => {
                        setShowEliminarModal(false);
                        setAdminAEliminar(null);
                    }}
                    loading={loading}
                    error={error || undefined}
                />
            )}

            {showReactivarModal && adminAReactivar && (
                <ModalConfirmacion
                    titulo="Reactivar Administrador"
                    mensaje={`¿Está seguro que desea reactivar al administrador ${adminAReactivar.nombre} ${adminAReactivar.apellido}?`}
                    onConfirmar={confirmarReactivacion}
                    onCancelar={() => {
                        setShowReactivarModal(false);
                        setAdminAReactivar(null);
                    }}
                />
            )}

            {showExitoModal && (
                <ModalConfirmacion
                    titulo="Éxito"
                    mensaje={mensajeExito}
                    tipo="exito"
                    textoConfirmar="Aceptar"
                    onConfirmar={() => setShowExitoModal(false)}
                    onCancelar={() => setShowExitoModal(false)}
                />
            )}

        </div>

    );


}

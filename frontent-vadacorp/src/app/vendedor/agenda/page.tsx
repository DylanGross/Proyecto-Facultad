'use client';

import { useVisitas, VisitasFilters } from '@/hooks/visita/useVisita';
import { useEditarVisita } from '@/hooks/visita/useEditarVisita';
import { useDeleteVisita } from '@/hooks/visita/useEliminarVisita';
import { useCompletarVisita } from '@/hooks/visita/useCompletarVisita';
import { useAddVisita } from '@/hooks/visita/useAddVisita';
import { useClientes } from '@/hooks/cliente/useClientes';
import { Cliente } from '@/types/Cliente';
import { Visita } from '@/types/Visita';
import { useAuthGuard } from '@/hooks/auth/useAuthGuard';


import Header from '@/components/layout/Header';

import { FaRegCalendarAlt, FaEdit, FaTrash, FaCheckCircle, FaPlus } from "react-icons/fa";

import { toast } from 'react-hot-toast';

import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { EventDropArg, EventClickArg, DatesSetArg } from '@fullcalendar/core';

import RegistroVisita from '@/components/visita/RegistroVisita';
import EliminarVisitaConfirmacion from '@/components/visita/EliminarVisitaConfirmacion';
import BotonVoler from '@/components/layout/BotonVolver';
import CompletarVisitaModal from '@/components/visita/CompletarVisitaModal';
import DetalleVisitaModal from '@/components/visita/DetalleVisitaModal';

import { useActualizarHorarioVisita } from '@/hooks/visita/useActHorarioVisita';


import { useMemo, useRef, useState, useEffect } from 'react';
import './agenda.css';




export default function Agenda() {
    const { user } = useAuthGuard('vendedor');
    
    const { actualizarHorario } = useActualizarHorarioVisita();
    // Detectar mobile dinámicamente
    const [isMobile] = useState(
        typeof window !== 'undefined' ? window.innerWidth <= 640 : false
    );
    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => {
        setIsMounted(true);
        const handleResize = () => {
            // isMobile está en el estado, pero ya no lo actualizamos
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);
    
    const calendarRef = useRef<FullCalendar | null>(null);

    const vendedorId = user?.vendedorId ?? null;
    const [filters, setFilters] = useState<VisitasFilters>({});

    // Actualizar filters cuando vendedorId esté disponible
    useEffect(() => {
        if (typeof vendedorId === 'number' && (!filters.vendedorId || filters.vendedorId !== vendedorId)) {
            setFilters((prev) => ({ ...prev, vendedorId }));
        }
    }, [vendedorId]);

    const handleDatesSet = (arg: DatesSetArg) => {
        const toYMD = (d: Date) => d.toISOString().slice(0, 10);
        setFilters((prev) => ({
            ...prev,
            fechaInicio: toYMD(arg.start),
            fechaFin: toYMD(new Date(arg.end.getTime() - 1)),
        }));
    };

    const { visitas } = useVisitas(filters, {}, {
        enabled: !!vendedorId && !!filters.fechaInicio,
    });
    const { editarVisita } = useEditarVisita();
    const { deleteVisita } = useDeleteVisita();
    const { completarVisita } = useCompletarVisita();
    const { addVisita } = useAddVisita();
    const { clientes } = useClientes(
        typeof user?.vendedorId === 'number' ? { vendedorId: user.vendedorId } : undefined,
        {},
        { enabled: typeof user?.vendedorId === 'number' }
    );

    // Estados para los modales
    const [modalCrearAbierto, setModalCrearAbierto] = useState(false);
    const [modalEditarAbierto, setModalEditarAbierto] = useState(false);
    const [modalEliminarAbierto, setModalEliminarAbierto] = useState(false);
    const [modalCompletarAbierto, setModalCompletarAbierto] = useState(false);
    const [modalDetalleAbierto, setModalDetalleAbierto] = useState(false);
    const [visitaSeleccionada, setVisitaSeleccionada] = useState<Visita | null>(null);

    const roundToSlot = (hora: string): string => {
        const [h, m] = hora.split(':').map(Number);
        const roundedM = m < 30 ? 0 : 30;
        return `${h.toString().padStart(2, '0')}:${roundedM.toString().padStart(2, '0')}`;
    };

    const eventos = visitas.map((v: { id: number; fecha: string; hora: string; horaFin?: string | null; estado?: boolean; cliente?: { nombreComercio?: string; nombre?: string } }) => {
        const tieneHoraFin = Boolean(v.horaFin);
        const roundedStart = roundToSlot(v.hora);
        const [rh, rm] = roundedStart.split(':').map(Number);
        const endDate = new Date();
        endDate.setHours(rh, rm + 30, 0, 0);
        const roundedEnd = `${endDate.getHours().toString().padStart(2, '0')}:${endDate.getMinutes().toString().padStart(2, '0')}`;

        return {
            id: v.id.toString(),
            title: v.cliente ? `${v.cliente.nombreComercio || v.cliente.nombre}` : 'Sin cliente',
            start: `${v.fecha}T${roundedStart}`,
            end: `${v.fecha}T${roundedEnd}`,
            estado: v.estado,
            tieneHoraFin: tieneHoraFin,
            horaReal: v.hora,
        };
    });

    const handleEventDrop = async (info: EventDropArg) => {
        const { id } = info.event;
        const evento = eventos.find((e: { id: string; estado?: boolean }) => e.id === id);
        if (evento?.estado) {
            toast.error("No se puede mover una visita ya completada");
            info.revert();
            return;
        }
        // Usar la fecha exacta y redondear la hora
        const nuevaFechaHora = info.event.startStr;
        const [nuevaFecha] = nuevaFechaHora.split('T');
        const date = info.event.start!;
        const minutes = date.getMinutes();
        let roundedMinutes = Math.round(minutes / 30) * 30;
        let roundedHour = date.getHours();
        if (roundedMinutes === 60) {
            roundedHour += 1;
            roundedMinutes = 0;
        }
        const nuevaHora = `${roundedHour.toString().padStart(2, '0')}:${roundedMinutes.toString().padStart(2, '0')}`;

        try {
            await actualizarHorario(Number(id), nuevaFecha, nuevaHora);
            toast.success('Horario actualizado correctamente.');
        } catch (error: unknown) {
            const err = error as { message?: string };
            toast.error(err.message || 'Error al actualizar horario');
        }
    }

    const handleEventClick = (clickInfo: EventClickArg) => {
        const visitaId = parseInt(clickInfo.event.id);
        const visita = visitas.find((v) => v.id === visitaId);

        if (visita) {
            setVisitaSeleccionada(visita);
            setModalDetalleAbierto(true);
        }
    }

    const handleEditarVisita = () => {
        // Verificar si el cliente está activo
        if (visitaSeleccionada?.cliente?.activo === false) {
            toast.error('No se puede editar visitas de clientes inactivos');
            return;
        }
        setModalDetalleAbierto(false);
        setModalEditarAbierto(true);
    }

    const handleEliminarVisita = () => {
        setModalDetalleAbierto(false);
        setModalEliminarAbierto(true);
    }

    const handleCompletarVisita = () => {
        // Verificar si el cliente está activo
        if (visitaSeleccionada?.cliente?.activo === false) {
            toast.error('No se puede completar visitas de clientes inactivos');
            return;
        }
        setModalDetalleAbierto(false);
        setModalCompletarAbierto(true);
    }

    const handleCloseModals = () => {
        setModalCrearAbierto(false);
        setModalEditarAbierto(false);
        setModalEliminarAbierto(false);
        setModalCompletarAbierto(false);
        setModalDetalleAbierto(false);
        setVisitaSeleccionada(null);
    }

    const handleConfirmarEdicion = async (data: { fecha?: string; hora?: string; direccion?: string; comentario?: string }) => {
        if (visitaSeleccionada) {
            try {
                await editarVisita(visitaSeleccionada.id, data);
                toast.success('Visita editada correctamente');
                handleCloseModals();
            } catch {
                toast.error('Error al editar la visita');
            }
        }
    }

    const handleConfirmarEliminacion = async (id: string) => {
        try {
            await deleteVisita(id);
            toast.success('Visita eliminada correctamente');
            handleCloseModals();
        } catch {
            toast.error('Error al eliminar la visita');
        }
    }

    const handleConfirmarCompletar = async (data: { comentario: string; clasificacion: string; horaFin: string; hora: string }) => {
        if (visitaSeleccionada) {
            try {
                await completarVisita(visitaSeleccionada.id, data);
                toast.success('Visita completada correctamente');
                handleCloseModals();
            } catch {
                toast.error('Error al completar la visita');
            }
        }
    }





    return (
        <div className='min-h-screen pt-20 md:pt-4 bg-linear-to-b from-white to-gray-200 flex flex-col gap-5 md:gap-3'>
            <Header icon={<FaRegCalendarAlt className="text-3xl" />} />
            <BotonVoler></BotonVoler>

            {/* Guía de colores y botón de crear */}
            <div className='w-full px-2 sm:px-4'>
                <div className='max-w-7xl mx-auto flex items-center justify-between gap-6'>
                    {/* Guía de colores */}
                    <div className='flex items-center gap-4'>
                        <div className='flex items-center gap-2'>
                            <div className='w-4 h-4 bg-red-500 rounded'></div>
                            <span className='text-xs sm:text-sm text-gray-700'>Pendientes</span>
                        </div>
                        <div className='flex items-center gap-2'>
                            <div className='w-4 h-4 bg-green-500 rounded'></div>
                            <span className='text-xs sm:text-sm text-gray-700'>Completadas</span>
                        </div>
                    </div>
                    
                    {/* Botón crear visita */}
                    <button
                        onClick={() => setModalCrearAbierto(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-lg shadow-lg transition-all hover:scale-105 flex items-center gap-2 cursor-pointer"
                    >
                        <FaPlus className="text-base sm:text-lg" />
                        <span className="text-sm sm:text-base font-medium">Crear Visita</span>
                    </button>
                </div>
            </div>

            <div className='w-full px-2 sm:px-4'>
                <div className='max-w-7xl mx-auto h-[600px] md:h-[850px] bg-gray-50 text-black rounded-xl shadow-2xl'>
                    <FullCalendar
                        eventContent={(arg) => {
                            const isWeekView = arg.view.type === 'timeGridWeek';

                            if (isWeekView) {
                                return {
                                    html: `<div class='fc-event-title-only'>${arg.event.title}</div>`
                                };
                            }

                            // Vista diaria: mostrar hora + nombre
                            const tieneHoraFin = arg.event.extendedProps.tieneHoraFin;
                            let timeText = arg.timeText;
                            if (!tieneHoraFin && timeText.includes(' - ')) {
                                timeText = timeText.split(' - ')[0];
                            }
                            let customTime = timeText;
                            if (isMobile && timeText.includes(' - ')) {
                                const [start, end] = timeText.split(' - ');
                                customTime = `${start}\n${end}`;
                            }
                            return {
                                html: `<div class='fc-event-time' style='white-space:pre-line;'>${customTime}</div><div class='fc-event-title'>${arg.event.title}</div>`
                            };
                        }}
                        eventClassNames={(arg) => {
                            return arg.event.extendedProps.estado ? ['bg-green-500', 'text-white'] : ['bg-red-500', 'text-white'];
                        }}
                        height="100%"
                        eventBackgroundColor='red'
                        eventBorderColor="#991800"
                        allDaySlot={false}
                        ref={calendarRef}
                        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                        initialView="timeGridWeek"
                        locale="es"
                        timeZone="local"

                        editable={true}
                        eventStartEditable={true}
                        eventDurationEditable={false}
                        eventOverlap={false}
                        slotDuration="00:30:00"


                        eventMinHeight={40}
                        eventMaxStack={1}
                        nowIndicator={true}
                        events={eventos}

                        datesSet={handleDatesSet}
                        eventDrop={handleEventDrop}
                        eventClick={handleEventClick}




                        headerToolbar={{
                            right: 'prev,next',
                            center: 'title',
                            left: 'timeGridWeek,timeGridDay'
                        }}
                        buttonText={{
                            week: 'Semana',
                            day: 'Día'
                        }}
                    />
                </div>
            </div>

            {/* Modal de detalles de la visita */}
            {modalDetalleAbierto && visitaSeleccionada && (
                <DetalleVisitaModal
                    visita={visitaSeleccionada}
                    onClose={handleCloseModals}
                    onEditar={!visitaSeleccionada.estado ? handleEditarVisita : undefined}
                    onEliminar={!visitaSeleccionada.estado ? handleEliminarVisita : undefined}
                    onCompletar={!visitaSeleccionada.estado ? handleCompletarVisita : undefined}
                />
            )}

            {/* Modal para editar visita */}
            {modalEditarAbierto && visitaSeleccionada && (
                (() => {
                    const visitaOriginal = visitas.find((v: typeof visitas[0]) => v.id === visitaSeleccionada?.id);
                    const cliente = clientes.find((c: Cliente) => c.id === visitaOriginal?.clienteId);

                    let fechaInput = '';
                    let horaInput = '';
                    if (visitaOriginal?.fecha) {
                        const d = new Date(visitaOriginal.fecha);
                        fechaInput = d.toISOString().slice(0, 10);
                    }
                    if (visitaOriginal?.hora) {
                        horaInput = visitaOriginal.hora;
                    }

                    return (
                        <RegistroVisita
                            editMode={true}
                            initialValues={{
                                id: visitaOriginal?.id,
                                fecha: fechaInput,
                                hora: horaInput,
                                direccion: visitaOriginal?.direccion ?? '',
                                comentario: visitaOriginal?.comentario ?? '',
                                estado: visitaOriginal?.estado ?? false,
                                clienteId: cliente?.id ?? 0,
                            }}
                            clienteInfo={cliente}
                            onSubmit={async (data) => {
                                const original = { fecha: fechaInput, hora: horaInput };
                                const nuevos = { fecha: data.fecha, hora: data.hora };
                                if (JSON.stringify(original) === JSON.stringify(nuevos)) {
                                    toast('No se realizaron cambios');
                                    handleCloseModals();
                                    return;
                                }

                                try {
                                    await editarVisita(visitaSeleccionada.id, data);
                                    toast.success("Visita editada correctamente");
                                    handleCloseModals();
                                } catch (err) {
                                    toast.error("Error al editar la visita");
                                }
                            }}
                            onClose={handleCloseModals}
                            titulo="Editar visita"
                            textoBoton="Guardar cambios"
                        />
                    );
                })()
            )}

            {/* Modal para eliminar visita */}
            <EliminarVisitaConfirmacion
                open={modalEliminarAbierto}
                onClose={handleCloseModals}
                visita={
                    visitaSeleccionada
                        ? {
                            id: String(visitaSeleccionada.id),
                            clienteNombre: visitaSeleccionada.cliente?.nombreComercio || visitaSeleccionada.cliente?.nombre || 'Cliente',
                            fecha: `${visitaSeleccionada.fecha} ${visitaSeleccionada.hora ?? ""}`.trim(),
                        }
                        : undefined
                }
                onConfirm={handleConfirmarEliminacion}
            />

            {/* Modal para completar visita */}
            {modalCompletarAbierto && visitaSeleccionada && (
                <CompletarVisitaModal
                    visita={{
                        id: visitaSeleccionada.id,
                        clienteNombre: visitaSeleccionada.cliente?.nombreComercio || visitaSeleccionada.cliente?.nombre || 'Cliente',
                        fecha: visitaSeleccionada.fecha,
                        hora: visitaSeleccionada.hora || '',
                    }}
                    onConfirm={handleConfirmarCompletar}
                    onClose={handleCloseModals}
                />
            )}

            {/* Modal para crear nueva visita */}
            {modalCrearAbierto && (
                <RegistroVisita
                    editMode={false}
                    onSubmit={async (data) => {
                        try {
                            await addVisita({ ...data, vendedorId: user?.vendedorId });
                            toast.success("Visita creada correctamente");
                            handleCloseModals();
                        } catch (err) {
                            toast.error("Error al crear la visita");
                        }
                    }}
                    onClose={handleCloseModals}
                    titulo="Crear nueva visita"
                    textoBoton="Crear visita"
                />
            )}

        </div>

    )
}




'use client';

import Header from '@/components/layout/Header';
import { FaRegCalendarAlt } from "react-icons/fa";
import { IoReturnUpBack } from "react-icons/io5";
import { Toaster, toast } from 'react-hot-toast';

import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { EventClickArg, DatesSetArg } from '@fullcalendar/core';

import { useVisitas } from '@/hooks/visita/useVisita';
import { useVendedor } from '@/hooks/vendedor/useVendedor';
import { useAuthGuard } from '@/hooks/auth/useAuthGuard';
import { Visita } from '@/types/Visita';

import DetalleVisitaModal from '@/components/visita/DetalleVisitaModal';

import { useRef, useState, useEffect } from 'react';
import './agenda.css';


export default function AgendaAdmin() {
    useAuthGuard('administrador');
    
    // Detectar mobile dinámicamente
    const [isMobile, setIsMobile] = useState(
        typeof window !== 'undefined' ? window.innerWidth <= 640 : false
    );
    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 640);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const calendarRef = useRef<FullCalendar | null>(null);
    const { vendedores } = useVendedor();
    
    const [vendedorSeleccionado, setVendedorSeleccionado] = useState<number | null>(null);
    const [modalDetalleAbierto, setModalDetalleAbierto] = useState(false);
    const [visitaSeleccionada, setVisitaSeleccionada] = useState<Visita | null>(null);
    const [rangoFechas, setRangoFechas] = useState<{ fechaInicio: string; fechaFin: string } | null>(null);

    const handleDatesSet = (arg: DatesSetArg) => {
        const toYMD = (d: Date) => d.toISOString().slice(0, 10);
        setRangoFechas({
            fechaInicio: toYMD(arg.start),
            fechaFin: toYMD(new Date(arg.end.getTime() - 1)),
        });
    };

    const { visitas } = useVisitas(
        typeof vendedorSeleccionado === 'number' && rangoFechas
            ? { vendedorId: vendedorSeleccionado, ...rangoFechas }
            : {},
        {},
        { enabled: typeof vendedorSeleccionado === 'number' && !!rangoFechas }
    );

    const eventos = visitas.map((v: { id: number; fecha: string; hora: string; horaFin?: string | null; estado?: boolean; cliente?: { nombreComercio?: string; nombre?: string } }) => {
        // Si no hay horaFin, calcular 30 minutos después de la hora de inicio
        const tieneHoraFin = Boolean(v.horaFin);
        let endTime = v.horaFin;
        if (!endTime) {
            const [hours, minutes] = v.hora.split(':').map(Number);
            const date = new Date();
            date.setHours(hours, minutes + 30, 0, 0);
            endTime = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
        }
        
        return {
            id: v.id.toString(),
            title: v.cliente ? `${v.cliente.nombreComercio || v.cliente.nombre}` : 'Sin cliente',
            start: `${v.fecha}T${v.hora}`,
            end: `${v.fecha}T${endTime}`,
            estado: v.estado,
            tieneHoraFin: tieneHoraFin,
        };
    });

    const handleEventClick = (clickInfo: EventClickArg) => {
        const visitaId = parseInt(clickInfo.event.id);
        const visita = visitas.find((v) => v.id === visitaId);

        if (visita) {
            setVisitaSeleccionada(visita);
            setModalDetalleAbierto(true);
        }
    }

    const handleCloseModals = () => {
        setModalDetalleAbierto(false);
        setVisitaSeleccionada(null);
    }

    return (
        <div className='min-h-screen mt-16 md:mt-0 bg-gradient-to-b from-white to-gray-200 flex flex-col gap-5'>
            <Header icon={<FaRegCalendarAlt className="text-3xl" />} />
            
            {/* Contenedor del botón volver y selector de vendedor */}
            <div className='w-full px-2 sm:px-4 mt-8 md:mt-24'>
                <div className='max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center gap-4 ml-0 sm:ml-10'>
                    <div className="hidden md:block">
                        <button
                            className="bg-neutral-800 text-black px-2 py-2 rounded cursor-pointer hover:bg-neutral-600 transition text-sm flex justify-center"
                            style={{ minWidth: 'unset', maxWidth: '60px' }}
                            onClick={() => window.history.back()}
                        >
                            <IoReturnUpBack className="inline mr-1 text-white text-2xl font-bold" />
                        </button>
                    </div>
                    
                    {/* Selector de vendedor */}
                    <div className='flex-1 w-full sm:w-auto'>
                        <select
                            id="vendedor-select"
                            className='w-full sm:w-auto min-w-[250px] p-2 border border-gray-300 rounded-md bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm'
                            value={vendedorSeleccionado || ''}
                            onChange={(e) => setVendedorSeleccionado(Number(e.target.value) || null)}
                        >
                            <option value="">-- Seleccione un vendedor --</option>
                            {vendedores.map((vendedor) => (
                                <option key={vendedor.id} value={vendedor.id}>
                                    {vendedor.nombre} {vendedor.apellido}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Calendario */}
            {vendedorSeleccionado ? (
                <div className='w-full px-2 sm:px-4'>
                    <div className='max-w-6xl mx-auto h-[600px] bg-gray-50 text-black rounded-xl shadow-2xl mt-3 md:mt-6'>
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

                            editable={false}
                            eventStartEditable={false}
                            eventDurationEditable={false}
                            eventOverlap={false}
                            slotDuration="00:30:00"

                            eventMinHeight={40}
                            eventMaxStack={3}
                            nowIndicator={true}
                            events={eventos}

                            datesSet={handleDatesSet}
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
            ) : (
                <div className='w-full px-2 sm:px-4'>
                    <div className='max-w-6xl mx-auto bg-white rounded-lg shadow-md p-8 text-center'>
                        <p className='text-gray-600 text-lg'>
                            Por favor, seleccione un vendedor para ver su agenda.
                        </p>
                    </div>
                </div>
            )}

            {/* Modal de detalles de la visita */}
            {modalDetalleAbierto && visitaSeleccionada && (
                <DetalleVisitaModal
                    visita={visitaSeleccionada}
                    onClose={handleCloseModals}
                />
            )}

            <Toaster position="top-center" />
        </div>
    )
}

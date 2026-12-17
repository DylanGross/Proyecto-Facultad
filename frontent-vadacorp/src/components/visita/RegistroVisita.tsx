'use client';
import React, { useState, useEffect } from 'react';
import { ClienteErrores } from '@/hooks/cliente/useValidarCliente';
import { Visita } from '../../types/Visita';
import { useValidarAddVisita } from '@/hooks/visita/useValidarAddVisita';
import { Cliente } from '../../types/Cliente';
import { Admin } from '../../types/Admin';
import useAuth from "@/hooks/auth/useAuth";
import { capitalizarPrimeraLetra } from '@/utils/capitalize';
import { API_URL } from '@/config/api';
import { mapVisitToVisita, type VisitBack } from '@/utils/apiMappers';

import { useClientes } from '@/hooks/cliente/useClientes';
import FechaPicker from '../ui/FechaPicker';
import { parse, format } from 'date-fns';

type VisitaFormState = {
    fecha: Date | null;
    hora: string;
    direccion: string;
    comentario?: string;
    estado: boolean;
    clienteId: number;
};

interface Props {
    onSubmit: (data: Omit<Visita, 'id' | 'activo' | 'vendedorId' | 'clasificacion'>) => Promise<void>;
    onClose?: () => void;
    titulo?: string;
    textoBoton?: string;
    editMode?: boolean;
    initialValues?: Partial<Visita>;
    clienteInfo?: Cliente;
}

export default function RegistroVisita({
    onSubmit,
    onClose,
    titulo = 'Registrar visita',
    textoBoton = 'Registrar',
    editMode = false,
    initialValues = {},
    clienteInfo,
}: Props) {
    const [form, setForm] = useState<VisitaFormState>({

        fecha: initialValues.fecha
            ? parse(initialValues.fecha, 'yyyy-MM-dd', new Date())
            : null,
        hora: initialValues.hora || '',
        direccion: initialValues.direccion || '',
        comentario: initialValues.comentario || '',
        estado: initialValues.estado ?? false,
        clienteId: initialValues.clienteId || 0,
    });

    // Estado para errores de validación
    type VisitaErrores = {
        fecha?: string;
        hora?: string;
        direccion?: string;
        cliente?: string;
        clienteId?: string;
        nombreComercio?: string;
        provincia?: string;
        ciudad?: string;
        general?: string;
    };
    const [errores, setErrores] = useState<VisitaErrores>({});
    const [formEnviado, setFormEnviado] = useState(false);

    // Estado independiente solo para nombre de comercio
    const [nombreComercio, setNombreComercio] = useState(clienteInfo?.nombreComercio || '');
    const [provincia, setProvincia] = useState(clienteInfo?.provincia || '');
    const [ciudad, setCiudad] = useState(clienteInfo?.ciudad || '');

    // Estado para el datepicker
    const fechaDate = form.fecha ? new Date(form.fecha) : null;

    // Hook para obtener vendedores
    // Hook de validación de registro de visita
    const { validar } = useValidarAddVisita();
    const { user, isAdmin } = useAuth();
    const { clientes } = useClientes({ vendedorId: user?.vendedorId }, { limit: 500 }, { enabled: !!user?.vendedorId });
    const [clienteBuscado, setClienteBuscado] = useState(editMode && clienteInfo ? `${clienteInfo.nombre} ${clienteInfo.apellido} - ${clienteInfo.nombreComercio}` : '');
    const [clientesFiltrados, setClientesFiltrados] = useState<Cliente[]>([]);




    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        
        // Capitalizar primera letra para campos de texto relevantes
        const camposACapitalizar = ['direccion', 'nombreComercio'];
        const valorFinal = camposACapitalizar.includes(name) ? capitalizarPrimeraLetra(value) : value;
        
        if (name === 'nombreComercio') setNombreComercio(valorFinal);
        else setForm({ ...form, [name]: valorFinal });

        // Si ya intentó enviar, revalidar en cada cambio
        if (formEnviado) {
            const payload = {
                ...form,
                direccion: name === 'direccion' ? valorFinal : form.direccion,
                fecha: form.fecha ? format(form.fecha, 'yyyy-MM-dd') : '',
                hora: form.hora?.trim(),
                estado: false,
            };
            // Convertir fecha a string antes de validar
            const payloadValidar = { ...payload, fecha: payload.fecha };
            const nuevosErrores = validar(payloadValidar);
            setErrores(nuevosErrores);
        }
    };

    // Filtra clientes según lo que escribe el usuario
    useEffect(() => {
        if (clienteBuscado.trim() === '') {
            setClientesFiltrados([]);
            return;
        }
        const filtro = clienteBuscado.toLowerCase();
        setClientesFiltrados(
            clientes.filter((c: Cliente) =>
                `${c.nombre} ${c.apellido} ${c.nombreComercio} ${c.codigo ?? ''}`.toLowerCase().includes(filtro)
            )
        );
    }, [clienteBuscado, clientes]);

    // Cuando selecciona un cliente de la lista
    const handleSelectCliente = (cliente: Cliente) => {
        setForm({
            ...form,
            clienteId: cliente.id,
            direccion: cliente.direccion || '',
        });
        setNombreComercio(cliente.nombreComercio || '');
        setProvincia(cliente.provincia || '');
        setCiudad(cliente.ciudad || '');
        setClienteBuscado(`${cliente.nombre} ${cliente.apellido} - ${cliente.nombreComercio}`);
        setClientesFiltrados([]);
        // Si ya intentó enviar, revalidar
        if (formEnviado) {
            const payload = {
                ...form,
                clienteId: cliente.id,
                direccion: cliente.direccion || '',
                nombreComercio: cliente.nombreComercio || '',
                provincia: cliente.provincia || '',
                ciudad: cliente.ciudad || '',
                fecha: form.fecha ? format(form.fecha, 'yyyy-MM-dd') : '',
            };
            // Convertir fecha a string antes de validar
            const payloadValidar = { ...payload, fecha: payload.fecha };
            const nuevosErrores = validar(payloadValidar);
            setErrores(nuevosErrores);
        }
    };

    // Función para validar solapamiento de horarios
    const validarSolapamientoHorarios = async (fecha: string, hora: string, visitaIdExcluir?: number) => {
        try {
            const response = await fetch(`${API_URL}/visits?sellerId=${user?.vendedorId}`, {
                credentials: 'include'
            });
            
            if (!response.ok) return null;

            const data = await response.json();
            const visitsBack: VisitBack[] = Array.isArray(data) ? data : (data.visits ?? []);
            
            // Mapear a español para mantener consistencia
            const visitas = visitsBack.map(mapVisitToVisita);

            // Filtrar visitas del mismo día (excluyendo la visita actual si es edición)
            const visitasMismoDia = visitas.filter(v => {
                // Si estamos editando, excluir esta visita de la comparación
                if (visitaIdExcluir && v.id === visitaIdExcluir) return false;
                return v.fecha === fecha && !v.estado; // Solo visitas pendientes
            });

            // Convertir hora a minutos para comparar
            const [horaH, horaM] = hora.split(':').map(Number);
            const horaEnMinutos = horaH * 60 + horaM;

            // Verificar si hay solapamiento (requiere mínimo 30 min de diferencia)
            for (const visita of visitasMismoDia) {
                const [vHoraH, vHoraM] = visita.hora.split(':').map(Number);
                const visitaHoraEnMinutos = vHoraH * 60 + vHoraM;
                const diferencia = Math.abs(horaEnMinutos - visitaHoraEnMinutos);

                if (diferencia < 30) {
                    return `Ya existe una visita a las ${visita.hora}. Debe haber mínimo 30 minutos de diferencia.`;
                }
            }

            return null;
        } catch (error) {
            console.error('Error al validar horarios:', error);
            return null;
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormEnviado(true);

        // Concatenar dirección completa: calle + ciudad + provincia
        const direccionCompleta = [
            form.direccion?.trim(),
            ciudad?.trim(),
            provincia?.trim()
        ].filter(Boolean).join(', ');

        const payload = {
            ...form,
            direccion: direccionCompleta,
            fecha: form.fecha ? format(form.fecha, 'yyyy-MM-dd') : '',
            hora: form.hora?.trim(),
            estado: false,
        };
        const erroresVal = validar({ ...payload, nombreComercio, provincia, ciudad });

        // Validar solapamiento de horarios
        if (payload.fecha && payload.hora) {
            const errorHorario = await validarSolapamientoHorarios(
                payload.fecha,
                payload.hora,
                editMode && initialValues?.id ? initialValues.id : undefined
            );
            if (errorHorario) {
                erroresVal.hora = errorHorario;
            }
        }

        setErrores(erroresVal);
        if (Object.keys(erroresVal).length > 0) {
            return;
        }
        await onSubmit(payload as Omit<Visita, 'id' | 'activo' | 'vendedorId' | 'clasificacion'>);
    };


    return (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-white/5 backdrop-blur-[2px]">

            <div className="relative w-full max-w-2xl bg-white rounded-2xl p-8 shadow flex flex-col mx-auto mt-8 justify-center ">
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute top-4 right-4 text-black hover:text-gray-700 text-2xl font-bold focus:outline-none cursor-pointer"
                        aria-label="Cerrar"
                    >
                        ×
                    </button>
                )}
                <form onSubmit={handleSubmit} autoComplete="off">
                    <h2 className="text-2xl font-bold text-gray-600 mb-6">{titulo}</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                        {/* Columna izquierda */}
                        <div className="flex flex-col gap-4">
                            {/* Cliente */}
                            <div className="relative">
                                <label className="text-sm mb-1 font-medium text-gray-700">Cliente</label>
                                <div className="mb-4 relative">
                                    {editMode && clienteInfo ? (
                                        <input
                                            type="text"
                                            value={`${clienteInfo.nombre} ${clienteInfo.apellido} - ${clienteInfo.nombreComercio}`}
                                            disabled
                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-100 text-black"
                                        />
                                    ) : (
                                        <>
                                            <input
                                                type="text"
                                                id="clienteBuscado"
                                                name="clienteBuscado"
                                                value={clienteBuscado}
                                                onChange={e => setClienteBuscado(e.target.value)}
                                                autoComplete="off"
                                                placeholder='Cliente'
                                                className="mt-0 py-2 block w-full border-b border-b-gray-400 focus:outline-none focus:border-b-black sm:text-sm text-black"
                                            />
                                            {/* Lista de clientes filtrados */}
                                            {clientesFiltrados.length > 0 && (
                                                <ul className="bg-white border border-gray-300 rounded mt-1 max-h-40 overflow-y-auto z-20 absolute w-full left-0">
                                                    {clientesFiltrados.map(cliente => (
                                                        <li
                                                            key={cliente.id}
                                                            className="px-4 py-2 cursor-pointer hover:bg-indigo-100 text-black"
                                                            onClick={() => handleSelectCliente(cliente)}
                                                        >
                                                            <span className="font-semibold text-black">{cliente.nombre} {cliente.apellido}</span> <span className="text-black">- {cliente.nombreComercio}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                            {errores.clienteId && (
                                                <span className="text-red-600 text-xs mt-1 block">{errores.clienteId}</span>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                            {/* Nombre de Comercio debajo de cliente */}
                            <div className="flex flex-col text-gray-400 relative">
                                <label className="text-sm mb-1 font-medium  text-gray-700">Nombre de Comercio</label>
                                <input name="nombreComercio" placeholder="Nombre de Comercio" value={nombreComercio} onChange={handleChange} disabled className="border-b border-gray-400 bg-gray-50 focus:border-black outline-none px-1 py-2 text-gray-600" />
                                <span className="text-red-600 text-xs min-h-[18px] block absolute left-0" style={{ top: '100%' }}>{errores.nombreComercio || ''}</span>
                            </div>
                            {/* Dirección debajo de nombre de comercio */}
                            <div className="flex flex-col text-gray-400 relative">
                                <label className="text-sm mb-1 font-medium text-gray-700">Dirección</label>
                                <input
                                    name="direccion"
                                    type="text"
                                    placeholder="Dirección"
                                    value={form.direccion}
                                    disabled
                                    className="border-b border-gray-300 outline-none px-1 py-2 bg-gray-50 text-gray-600 "
                                />
                                <span className="text-red-600 text-xs min-h-[18px] block absolute left-0" style={{ top: '100%' }}>{errores.direccion || ''}</span>
                            </div>
                            {/*  Ciudad*/}
                            <div className="flex flex-col text-gray-400 relative">
                                <label className="text-xs md:text-sm mb-1 font-medium  text-gray-700">Ciudad</label>
                                <input name="ciudad" placeholder="Ciudad" value={ciudad} onChange={handleChange} disabled className="border-b border-gray-400 bg-gray-50 focus:border-black outline-none px-1 py-1 md:py-2 text-xs md:text-sm text-gray-600" />
                                <span className="text-red-600 text-xs min-h-[18px] block absolute left-0" style={{ top: '100%' }}>{errores.ciudad || ''}</span>
                            </div>


                        </div>
                        {/* Columna derecha */}

                        <div className="flex flex-col gap-4">
                            {/* Provincia debajo de dirección */}
                            <div className="flex flex-col text-gray-400 relative">
                                <label className="text-xs md:text-sm mb-1 font-medium text-gray-700">Provincia</label>
                                <input
                                    name="provincia"
                                    type="text"
                                    placeholder="Provincia del cliente"
                                    value={provincia}
                                    disabled
                                    className="border-b border-gray-300 outline-none px-1 py-1 md:py-2 bg-gray-50 text-xs md:text-sm text-gray-600 "
                                />
                                <span className="text-red-600 text-xs min-h-[18px] block absolute left-0" style={{ top: '100%' }}>{errores.provincia || ''}</span>
                            </div>
                            {/* Fecha con FechaPicker */}
                            <div className="flex flex-col text-gray-400 relative">
                                <FechaPicker
                                    value={fechaDate}
                                    onChange={date => {
                                        setForm(f => ({
                                            ...f,
                                            fecha: date || null,

                                        }));
                                    }}
                                    label="Fecha"
                                    required
                                />
                                <span className="text-red-600 text-xs min-h-[18px] block absolute left-0" style={{ top: '100%' }}>{errores.fecha || ''}</span>
                            </div>
                            {/* Hora debajo de fecha */}
                            <div className="flex flex-col text-gray-400 relative">
                                <label className="text-xs md:text-sm mb-1 font-medium text-gray-700">Hora</label>
                                <input
                                    type="time"
                                    name="hora"
                                    step={60}
                                    value={form.hora || ""}
                                    onChange={(e) => setForm((f) => ({ ...f, hora: e.target.value }))}
                                    className="border-b border-gray-400 focus:border-black outline-none px-1 py-1 md:py-2 bg-transparent text-xs md:text-sm text-black"
                                />
                                <span className="text-red-600 text-xs min-h-[18px] block absolute left-0" style={{ top: '100%' }}>{errores.hora || ''}</span>
                            </div>
                        </div>
                    </div>
                    <button type="submit" className="mt-8 w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800 transition-colors cursor-pointer">
                        {textoBoton}
                    </button>
                    {/* <span className="text-red-600 text-xs mt-4 block">{errores.general || ''}</span> */}
                </form>
            </div>
        </div>
    );
}

'use client';

import { useState } from 'react';

import Header from '@/components/layout/Header';
import BotonVolver from '@/components/layout/BotonVolver';
import VisitasFiltersModal from '@/components/visita/VisitasFiltersModal';
import VendedorMultiSelector from '@/components/vendedor/VendedorMultiSelector';
import ClientMultiSelector from '@/components/cliente/ClientMultiSelector';

import { useAuthGuard } from '@/hooks/auth/useAuthGuard';
import type { VisitasFilters } from '@/hooks/visita/useVisita';
import { useVisitas } from '@/hooks/visita/useVisita';
import { useClientes } from '@/hooks/cliente/useClientes';
import { useVendedor } from '@/hooks/vendedor/useVendedor';
import { useVisitStats } from '@/hooks/visita/useVisitStats';

import { IoFilterSharp } from 'react-icons/io5';
import { FaUserFriends, FaCheckCircle, FaRegClock } from 'react-icons/fa';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { MdOutlinePendingActions } from "react-icons/md";




const clasificacionOptionsGenericas = {
    includeSinClasificacion: true,
    values: ['En proceso', 'Concretada', 'Cotizado', 'Fallida'],
};

const coloresPorClasificacion: Record<string, string> = {
    'Cotizado': '#2563eb',         // azul — en negociación
    'Compró': '#16a34a',          // verde — compró
    'Compro': '#16a34a',          // verde — variante sin tilde
    'Concretada': '#6b7280',      // gris — concretada
    'Fallida': '#dc2626',         // rojo — no prosperó
    'En proceso': '#f59e0b',      // ámbar — todavía sin resolver
    'Sin clasificación': '#d1d5db', // gris claro — sin dato (distinto de "Concretada" para no confundirlos)
};



export default function Estadisticas() {
    useAuthGuard('administrador');

    const [isFiltersOpen, setFiltersOpen] = useState(false);
    const [filters, setFilters] = useState<VisitasFilters>({});

    const { visitas, loading } = useVisitas(
        { ...filters, }
    );

    const { estado: _estadoVisita, ...filtrosParaClientes } = filters;
    const { clientes, total: totalClientes } = useClientes(
        { ...filtrosParaClientes, vendedorId: filters.vendedorIds }
    );

    const { vendedores } = useVendedor();

    const { stats, loading: statsLoading } = useVisitStats(filters);


    const datosClasificacion = stats.byClassification.map((item) => ({
        name: item.classification ?? 'Sin clasificación',
        count: item.count,
        color: coloresPorClasificacion[item.classification ?? 'Sin clasificación'] ?? '#d1d5db',
    }));


    function parseTimeToMinutes(hhmm?: string | null) {
        if (!hhmm) return NaN;
        const [h, m] = hhmm.split(':').map(Number);
        return h * 60 + m;
    }

    const totalMinutos = visitas.reduce((acc, v) => {
        if (!v.estado || !v.hora || !v.horaFin) return acc; // solo completadas con horario cargado
        const inicio = parseTimeToMinutes(v.hora);
        const fin = parseTimeToMinutes(v.horaFin);
        if (fin > inicio) return acc + (fin - inicio);
        return acc;
    }, 0);

    const horas = Math.floor(totalMinutos / 60);
    const minutos = totalMinutos % 60;
    const tiempoFormateado = `${horas}h ${minutos}m`;



    const statsGenericas = [
        {
            key: 'clientes',
            label: 'Clientes',
            value: loading ? '...' : totalClientes,
            icon: <FaUserFriends className="text-lg sm:text-2xl" />,
            accent: 'text-blue-600 bg-blue-50',
        },
        {
            key: 'visitas',
            label: 'Visitas Realizadas',
            value: stats.byStatus.completed,
            icon: <FaCheckCircle className="text-lg sm:text-2xl" />,
            accent: 'text-green-600 bg-green-50',
        },
        {
            key: 'tiempo',
            label: 'Tiempo de visitas',
            value: loading ? '...' : tiempoFormateado,
            icon: <FaRegClock className="text-lg sm:text-2xl" />,
            accent: 'text-purple-600 bg-purple-50',
        },
        {
            key: 'pendientes',
            label: 'Visitas pendientes',
            value: loading ? '...' : stats.byStatus.pending,
            icon: <MdOutlinePendingActions className="text-lg sm:text-2xl" />,
            accent: 'text-gray-600 bg-gray-50',
        },
    ];

    //id no undefined
    const vendedoresValidos = vendedores.filter(
        (v): v is typeof v & { id: number } => typeof v.id === 'number'
    );


    return (
        <div className="min-h-screen bg-linear-to-b from-white to-gray-200 flex flex-col gap-0">
            <Header title="Estadísticas" />
            <BotonVolver />

            <div className="flex flex-col gap-0 items-center mt-[60px] md:mt-5 mb-6">
                {/* Barra de filtros, mismo patrón visual que Visitas/Clientes */}
                <div className="w-full max-w-[1100px] bg-neutral-700/95 rounded-lg flex items-center justify-center gap-6 px-4 py-2 md:px-6 md:py-3">
                    <div className="w-56">
                        <VendedorMultiSelector
                            vendedores={vendedoresValidos}
                            vendedoresSeleccionados={filters.vendedorIds ?? []}
                            todosSeleccionado={!filters.vendedorIds?.length}
                            onVendedoresChange={(ids) => setFilters(prev => ({ ...prev, vendedorIds: ids }))}
                            onTodosChange={(todos) => { if (todos) setFilters(prev => ({ ...prev, vendedorIds: undefined })); }}
                        />

                    </div>
                    <div className="w-72">
                        <ClientMultiSelector
                            clientes={clientes}
                            selectedClienteId={filters.clienteId}
                            onSelect={(cliente) => {
                                setFilters(prev => ({
                                    ...prev,
                                    clienteId: cliente?.id ?? undefined,
                                    clienteNombre: cliente
                                        ? `${cliente.nombre ?? ''} ${cliente.apellido ?? ''}`.trim()
                                        : undefined,
                                }));
                            }}



                        />
                    </div>


                    <button onClick={() => setFiltersOpen(true)} className="cursor-pointer">
                        <IoFilterSharp className="text-2xl md:text-2xl text-white transition-transform hover:scale-110" />
                    </button>
                </div>

                {/* Cards cuadradas con datos generales */}
                <div className="w-full max-w-[1100px] px-4 mt-6">
                    <div className="flex justify-center gap-4 flex-wrap">
                        {statsGenericas.map((stat) => (
                            <div
                                key={stat.key}
                                className="w-44 h-10 sm:aspect-square sm:h-full sm:w-32 md:w-36 bg-white rounded-2xl shadow-md border border-gray-200 flex items-center md:flex-col  md:items-center justify-start gap-2 p-3.5 hover:shadow-lg transition-shadow"
                            >
                                <div className={`rounded-full p-2 ${stat.accent}`}>
                                    {stat.icon}
                                </div>
                                <span className="text-sm sm:text-xl font-bold text-gray-800 text-center">
                                    {stat.value}
                                </span>
                                <span className="text-[12px] sm:text-xs font-medium text-gray-500 text-center leading-tight">
                                    {stat.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="w-full px-4 flex-wrap flex flex-col md:flex-row justify-center items-start gap-6">
                <div className="w-full min-w-72 max-w-md p-4 flex-1 bg-white rounded-2xl shadow-md border border-gray-200">
                    <ResponsiveContainer width="100%" height={260}>
                        <PieChart margin={{ top: 32, right: 24, bottom: 8, left: 24 }}>
                            <Pie
                                data={datosClasificacion}
                                dataKey="count"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={75}
                                label={({ name, percent }) => `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`}
                            >
                                {datosClasificacion.map((entry) => (
                                    <Cell key={entry.name} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>

                </div>

                <div className="w-full min-w-80 max-w-md p-4 flex-1 bg-white rounded-2xl shadow-md border border-gray-200">
                    <ResponsiveContainer width="100%" height={260} >
                        <BarChart data={stats.bySeller} barCategoryGap="0%" margin={{ bottom: 8 }}>
                            <XAxis dataKey="sellerName" />
                            <YAxis />
                            <CartesianGrid strokeDasharray="3 3" />
                            <Bar dataKey="count" fill='#2563eb' barSize={75} />
                            <Tooltip />
                        </BarChart>
                    </ResponsiveContainer>
                </div>


            </div>



            <VisitasFiltersModal
                open={isFiltersOpen}
                onClose={() => setFiltersOpen(false)}
                onApply={(newFilters) => {
                    setFilters(newFilters);
                    setFiltersOpen(false);
                }}
                onReset={() => setFilters({})}
                initialFilters={filters}
                clasificacionOptions={clasificacionOptionsGenericas}
                clientes={clientes}
                vendedores={vendedores}
            />



        </div>
    );
}

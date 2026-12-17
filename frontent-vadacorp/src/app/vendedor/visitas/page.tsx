'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-hot-toast';

import { useAuthGuard } from '@/hooks/auth/useAuthGuard';
import { useVisitas, type VisitasFilters } from '@/hooks/visita/useVisita';
import { useDeleteVisita } from '@/hooks/visita/useEliminarVisita';
import { useClientes } from '@/hooks/cliente/useClientes';
import { useAddVisita } from '@/hooks/visita/useAddVisita';
import useAuth from '@/hooks/auth/useAuth';
import { useEditarVisita } from '@/hooks/visita/useEditarVisita';
import { useCompletarVisita } from '@/hooks/visita/useCompletarVisita';
import { Cliente } from '@/types/Cliente';

import Header from '@/components/layout/Header';
import Spinner from '@/components/ui/Spinner';
import VisitaCard from '@/components/visita/VisitaCard';
import VisitasTabla from '@/components/visita/VisitasTabla';
import RegistroVisita from '@/components/visita/RegistroVisita';
import EliminarVisitaConfirmacion from '@/components/visita/EliminarVisitaConfirmacion';
import BotonVolver from '@/components/layout/BotonVolver';
import VisitasFiltersModal from '@/components/visita/VisitasFiltersModal';


import { IoMdAddCircle } from "react-icons/io";
import { FaEdit } from "react-icons/fa";
import { MdDelete } from "react-icons/md";
import { IoFilterSharp } from "react-icons/io5";

import CompletarVisitaModal from '@/components/visita/CompletarVisitaModal';
import VerComentarioModal from '@/components/visita/VerComentarioModal';
import { useConfigStore } from '@/stores/configStore';

const CLASIFICACION_FIJAS = ['En proceso', 'Concretada', 'Cotizado', 'Fallida'];

const columnas = [
    { key: "clienteNombre", label: "Cliente" },
    { key: "clienteNombreComercio", label: "Comercio" },
    { key: "clasificacion", label: "Clasificación" },
    { key: "fecha", label: "Fecha" },
    { key: "hora", label: "Hora" },
    { key: "direccion", label: "Dirección" },
    { key: "estado", label: "Estado" },
    { key: "comentario", label: "Comentario" }
];

type VisitaRow = {
    id: number;
    clienteNombre: string;
    clienteNombreComercio?: string;
    clasificacion?: string;
    fecha: string;
    hora?: string;
    horaFin?: string | null;
    horaInicioRaw?: string | null;
    estado?: boolean;
    direccion?: string;
    comentario?: string;
};

function normalize(str: string) {
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
}

function parseTimeToMs(value?: string | null) {
    if (!value) return NaN;
    const trimmed = value.trim();
    if (!trimmed) return NaN;
    const hhmmMatch = trimmed.match(/^(\d{1,2}):(\d{2})$/);
    if (hhmmMatch) {
        const hours = Number(hhmmMatch[1]);
        const minutes = Number(hhmmMatch[2]);
        if (Number.isNaN(hours) || Number.isNaN(minutes)) return NaN;
        return (hours * 60 + minutes) * 60 * 1000;
    }
    const parsed = Date.parse(trimmed);
    return Number.isNaN(parsed) ? NaN : parsed;
}

function formatDurationHHMM(ms: number) {
    const totalMinutes = Math.floor(ms / 60000);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export default function Visitas() {
    const { editarVisita } = useEditarVisita();
    const { completarVisita } = useCompletarVisita();
    const { user } = useAuthGuard('vendedor');
    const { itemsPerPage: limit } = useConfigStore(user?.id);

    const vendedorId = user?.vendedorId ?? null;
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [mostrarModalCrear, setMostrarModalCrear] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [selected, setSelected] = useState<VisitaRow | null>(null);
    const [mostrarEditar, setMostrarEditar] = useState(false);
    const [isFiltersOpen, setFiltersOpen] = useState(false);

    // Inicializar filters con vendedorId si está disponible, si no esperar
    const [filters, setFilters] = useState<VisitasFilters>(() => {
        return typeof vendedorId === 'number' ? { vendedorId } : {};
    });

    // Actualizar filters cuando vendedorId esté disponible
    useEffect(() => {
        if (typeof vendedorId === 'number' && (!filters.vendedorId || filters.vendedorId !== vendedorId)) {
            setFilters((prev) => ({ ...prev, vendedorId }));
        }
    }, [vendedorId, filters.vendedorId]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
            setPage(1);
            setSelected(null);
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    const { visitas, loading, total, filters: appliedFilters } = useVisitas(
        { ...filters, ...(debouncedSearch ? { clienteNombre: debouncedSearch } : {}) },
        { page, limit },
        { enabled: !!vendedorId && !!filters.vendedorId }
    );

    const maxPage = Math.max(1, Math.ceil(total / limit));

    const { deleteVisita } = useDeleteVisita();
    const { addVisita } = useAddVisita();

    const [mostrarModalCompletar, setMostrarModalCompletar] = useState(false);
    const [visitaACompletar, setVisitaACompletar] = useState<VisitaRow | null>(null);
    const [mostrarModalComentario, setMostrarModalComentario] = useState(false);
    const [visitaComentario, setVisitaComentario] = useState<VisitaRow | null>(null);

    const { clientes } = useClientes(vendedorId ? { vendedorId } : undefined, {}, { enabled: !!vendedorId });

    const handleSelect = (row: VisitaRow | null) => {
        setSelected(row);
    };

    const handleClickEliminar = () => {
        if (!selected) {
            toast.error("Seleccioná una visita primero");
            return;
        } else if (selected.estado === true) {
            toast.error("No se puede eliminar una visita ya realizada");
            return;
        };
        setOpenDelete(true);
    };
    const handleClickEditar = () => {
        if (!selected) {
            toast.error("Seleccioná una visita primero");
            return;
        } else if (selected.estado === true) {
            toast.error("No se puede editar una visita ya realizada");
            return;
        }
        
        // Verificar si el cliente está activo
        const visitaOriginal = visitas.find(v => v.id === selected.id);
        if (visitaOriginal?.cliente?.activo === false) {
            toast.error('No se puede editar visitas de clientes inactivos');
            return;
        }
        setMostrarEditar(true);
    };

    const handleApplyFilters = (newFilters: VisitasFilters) => {
        setFilters({
            ...newFilters,
            vendedorId: vendedorId || undefined,
        });
        setPage(1); // Resetear a página 1 cuando cambian los filtros
        setFiltersOpen(false);
    };



    const handleResetFilters = () => {
          setFilters(typeof vendedorId === 'number' ? { vendedorId } : {});

    };

    const clasificacionOptions = useMemo(() => {
        const values = new Set(CLASIFICACION_FIJAS);
        let includeSinClasificacion = false;

        visitas.forEach((visita) => {
            if (!visita.clasificacion) {
                includeSinClasificacion = true;
                return;
            }
            values.add(visita.clasificacion);
        });

        return {
            includeSinClasificacion: includeSinClasificacion || values.has('En proceso'),
            values: Array.from(values).sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' })),
        };
    }, [visitas]);




    const visitasFormateadas = visitas.map(v => ({
        ...v,
        clienteNombre: v.cliente ? `${v.cliente.nombre} ${v.cliente.apellido}` : '',
        clienteNombreComercio: v.cliente?.nombreComercio || '',
        clasificacion: v.clasificacion || 'En proceso',
        fecha: v.fecha ? (() => {
            const [year, month, day] = v.fecha.split('-');
            return `${day}/${month}/${year}`;
        })() : '',
        hora: v.horaFin ? `${v.hora || ''} - ${v.horaFin}` : (v.hora || ''),
        horaInicioRaw: v.hora ?? null,
        horaFin: v.horaFin ?? null,
        direccion: v.direccion || '',
        estado: v.estado ?? false,
    }));

    const visitasFiltradas = visitasFormateadas;

    const clienteNombreFilter = appliedFilters?.clienteNombre;
    const hasClientFilter =
        typeof appliedFilters?.clienteId === 'number' ||
        (typeof clienteNombreFilter === 'string' && clienteNombreFilter.trim().length > 0);

    const totalMsVendedor = visitasFiltradas.reduce((acc, visita) => {
        const horaInicioDesdeRaw = typeof visita.horaInicioRaw === 'string' ? visita.horaInicioRaw : undefined;
        const horaInicioDesdeTexto =
            !horaInicioDesdeRaw && typeof visita.hora === 'string'
                ? visita.hora.split('-')[0]?.trim()
                : horaInicioDesdeRaw;
        const horaFinRaw = typeof visita.horaFin === 'string' ? visita.horaFin : undefined;
        const inicioMs = parseTimeToMs(horaInicioDesdeTexto);
        const finMs = parseTimeToMs(horaFinRaw);
        if (Number.isFinite(inicioMs) && Number.isFinite(finMs) && finMs > inicioMs) {
            return acc + (finMs - inicioMs);
        }
        return acc;
    }, 0);
    const showTotalHoras = hasClientFilter && totalMsVendedor > 0;
    const totalHHMMVendedor = formatDurationHHMM(totalMsVendedor);

    // Mostrar pantalla de carga mientras se carga el usuario o las visitas iniciales
    if (loading) {
        return <Spinner />;
    }

    return (
        <div className='min-h-screen  flex flex-col gap-0 bg-linear-to-b from-white to-gray-200 '>

            <Header title='Visitas' />
            <BotonVolver />

            <div className='flex flex-col gap-0 items-center mb-20'>
                <div className="w-full max-w-[1380px] flex justify-center mt-[100px] md:mt-5 bg-neutral-700 md:rounded-t-lg ">
                    <div
                        className="bg-neutral-700/95 rounded-b-lg flex flex-wrap md:flex-nowrap items-center justify-between px-2 py-2 md:px-8 md:py-4 gap-2 md:gap-0 z-30 fixed top-16 left-0 right-0 w-full md:static md:top-0 md:left-auto md:right-auto md:w-auto "
                        style={{ maxWidth: '1380px' }}
                    >
                        <div className="flex flex-wrap md:flex-nowrap gap-2 md:gap-8 items-center justify-center flex-1 min-w-0">

                            <div className="flex flex-col items-start">
                                <span className="text-xs font-semibold text-white md:text-sm">
                                    {`Total visitas: ${visitasFiltradas.length}`}
                                </span>
                                {showTotalHoras && (
                                    <span className="text-xs font-semibold text-white md:text-sm">
                                        {`Total horas: ${totalHHMMVendedor} h`}
                                    </span>
                                )}
                            </div>
                            <IoFilterSharp
                                className="text-2xl md:text-3xl text-white transition-transform hover:scale-110 cursor-pointer align-middle leading-none"
                                onClick={() => setFiltersOpen(true)}
                            />
                            <input
                                type="text"
                                placeholder="Buscar"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="bg-white text-black px-3 py-2 rounded w-full md:w-[600px] mx-0 md:mx-4 border border-gray-300 text-sm md:text-base"
                                style={{ minWidth: 0 }}
                            />
                        </div>
                        <div className="flex gap-2 md:gap-4 items-center shrink-0">
                            <button
                                className="bg-white text-black rounded-full p-3 md:p-2 shadow hover:bg-gray-200 flex items-center justify-center text-xl md:text-2xl"
                                title="Añadir visita"
                                onClick={() => setMostrarModalCrear(true)}
                            >
                                <IoMdAddCircle className="text-xl md:text-2xl text-black transition-transform hover:scale-110 cursor-pointer align-middle leading-none" />
                            </button>

                            <button
                                className="bg-white text-black rounded-full p-3 md:p-2 shadow hover:bg-gray-200 flex items-center justify-center text-xl md:text-2xl"
                                title="Modificar visita"
                                onClick={handleClickEditar}

                            >
                                <FaEdit className="text-xl md:text-2xl text-black transition-transform hover:scale-110 cursor-pointer align-middle leading-none" />
                            </button>

                            <button
                                className="bg-white text-black rounded-full p-3 md:p-2 shadow hover:bg-gray-200 flex items-center justify-center text-xl md:text-2xl"
                                title="Eliminar visita"
                                onClick={handleClickEliminar}
                            >
                                <MdDelete className="text-xl md:text-2xl text-red-600 transition-transform hover:scale-110 cursor-pointer align-middle leading-none" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Cards para mobile, tabla para desktop */}
                <div className="w-full flex justify-center mt-18 md:mt-0">
                    {/* Cards: visible en mobile (block en sm, hidden en md+) */}
                    <div className="block md:hidden w-full max-w-[1380px] px-2">
                        {visitasFiltradas.length === 0 ? (
                            <div className="px-4 py-8 text-center text-sm text-gray-500">No hay visitas para mostrar.</div>
                        ) : (
                            visitasFiltradas.map((visita) => (
                                <VisitaCard
                                    key={visita.id}
                                    visita={visita}
                                    selected={selected?.id === visita.id}
                                    onSelect={(row) => handleSelect(row as VisitaRow | null)}
                                    onCompleteVisita={async (visitaId: number) => {
                                        const visitaEncontrada = visitasFiltradas.find(v => v.id === visitaId);
                                        if (visitaEncontrada) {
                                            const visitaParaModal: VisitaRow = {
                                                id: visitaEncontrada.id,
                                                clienteNombre: visitaEncontrada.clienteNombre,
                                                clienteNombreComercio: visitaEncontrada.clienteNombreComercio,
                                                clasificacion: visitaEncontrada.clasificacion,
                                                fecha: visitaEncontrada.fecha,
                                                hora: visitaEncontrada.hora,
                                                direccion: visitaEncontrada.direccion,
                                                estado: visitaEncontrada.estado === true,
                                                comentario: visitaEncontrada.comentario
                                            };
                                            setVisitaACompletar(visitaParaModal);
                                            setMostrarModalCompletar(true);
                                        }
                                    }}
                                    onVerComentario={(row) => {
                                        if (!row) return;
                                        const visitaParaComentario: VisitaRow = {
                                            id: row.id as number,
                                            clienteNombre: (row.clienteNombre as string) || '',
                                            clienteNombreComercio: row.clienteNombreComercio as string | undefined,
                                            clasificacion: row.clasificacion as string | undefined,
                                            fecha: (row.fecha as string) || '',
                                            hora: row.hora as string | undefined,
                                            direccion: row.direccion as string | undefined,
                                            estado: row.estado === true,
                                            comentario: row.comentario as string | undefined
                                        };
                                        setVisitaComentario(visitaParaComentario);
                                        setMostrarModalComentario(true);
                                    }}
                                />
                            ))
                        )}
                    </div>
                    {/* Tabla: visible en desktop (hidden en sm, block en md+) */}
                    <div className="hidden md:block w-full max-w-[1380px] ">
                        <VisitasTabla
                            columns={columnas}
                            data={visitasFiltradas}
                            onSelect={(row) => handleSelect(row as VisitaRow)}
                            selectedId={selected?.id}
                            onCompleteVisita={async (visitaId) => {
                                const visitaEncontrada = visitasFiltradas.find(v => v.id === visitaId);
                                if (visitaEncontrada) {
                                    // Verificar si el cliente está activo
                                    const visitaOriginal = visitas.find(v => v.id === visitaId);
                                    if (visitaOriginal?.cliente?.activo === false) {
                                        toast.error('No se puede completar visitas de clientes inactivos');
                                        return;
                                    }
                                    
                                    const visitaParaModal: VisitaRow = {
                                        id: visitaEncontrada.id,
                                        clienteNombre: visitaEncontrada.clienteNombre,
                                        clienteNombreComercio: visitaEncontrada.clienteNombreComercio,
                                        clasificacion: visitaEncontrada.clasificacion,
                                        fecha: visitaEncontrada.fecha,
                                        hora: visitaEncontrada.hora,
                                        direccion: visitaEncontrada.direccion,
                                        estado: visitaEncontrada.estado === true,
                                        comentario: visitaEncontrada.comentario
                                    };
                                    setVisitaACompletar(visitaParaModal);
                                    setMostrarModalCompletar(true);
                                }
                            }}
                            onVerComentario={(row) => {
                                const visitaParaComentario: VisitaRow = {
                                    id: row.id,
                                    clienteNombre: typeof row.clienteNombre === 'string' ? row.clienteNombre : '',
                                    clienteNombreComercio: typeof row.clienteNombreComercio === 'string' ? row.clienteNombreComercio : undefined,
                                    clasificacion: typeof row.clasificacion === 'string' ? row.clasificacion : undefined,
                                    fecha: typeof row.fecha === 'string' ? row.fecha : '',
                                    hora: typeof row.hora === 'string' ? row.hora : undefined,
                                    direccion: typeof row.direccion === 'string' ? row.direccion : undefined,
                                    estado: !!row.estado,
                                    comentario: typeof row.comentario === 'string' ? row.comentario : undefined
                                };
                                setVisitaComentario(visitaParaComentario);
                                setMostrarModalComentario(true);
                            }}
                        />
                    </div>
                </div>

                {/* Controles de paginación */}
                {(page > 1 || visitas.length === limit) && (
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
                        <span className='text-black'>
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

            {/* Modal Crear Visita */}
            {mostrarModalCrear && (
                <RegistroVisita
                    onSubmit={async (data) => {
                        setMostrarModalCrear(false);
                        try {
                            await addVisita({ ...data, vendedorId: user?.vendedorId });
                            toast.success("Visita creada correctamente");
                        } catch {
                            toast.error("Error al crear la visita");
                        }
                    }}
                    onClose={() => setMostrarModalCrear(false)}
                />
            )}

            <EliminarVisitaConfirmacion
                open={openDelete}
                onClose={() => setOpenDelete(false)}
                visita={
                    selected
                        ? {
                            id: String(selected.id),
                            clienteNombre: selected.clienteNombre,
                            fecha: `${selected.fecha} ${selected.hora ?? ""}`.trim(),
                        }
                        : undefined
                }
                onConfirm={async (id: string) => {
                    try {
                        await deleteVisita(id);
                        toast.success("Visita eliminada correctamente");
                        setSelected(null);
                        setOpenDelete(false);
                    } catch {
                        toast.error("Error al eliminar la visita");
                    }
                }}
            />

            {/* Modal Editar Visita */}
            {mostrarEditar && selected?.estado !== true && selected && (
                (() => {
                    const visitaOriginal = visitas.find(v => v.id === selected.id);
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
                                    setMostrarEditar(false);
                                    setSelected(null);
                                    return;
                                }

                                try {
                                    await editarVisita(selected.id, data);
                                    toast.success("Visita editada correctamente");
                                    setMostrarEditar(false);
                                    setSelected(null);
                                } catch {
                                    toast.error("Error al editar la visita");
                                }
                            }}
                            onClose={() => setMostrarEditar(false)}
                            titulo="Editar visita"
                            textoBoton="Guardar cambios"
                        />
                    );
                })()
            )}

            {/* Modal para completar visita */}
            {mostrarModalCompletar && visitaACompletar && (
                <CompletarVisitaModal
                    visita={{
                        id: visitaACompletar.id,
                        clienteNombre: visitaACompletar.clienteNombre,
                        fecha: visitaACompletar.fecha,
                        hora: visitaACompletar.hora || ''
                    }}
                    onClose={() => {
                        setMostrarModalCompletar(false);
                        setVisitaACompletar(null);
                    }}
                    onConfirm={async (data: { comentario: string; clasificacion: string; horaFin: string; hora: string }) => {
                        try {
                            await completarVisita(
                                Number(visitaACompletar.id),
                                data
                            );
                            toast.success("Visita completada correctamente");
                            setMostrarModalCompletar(false);
                            setVisitaACompletar(null);
                        } catch {
                            toast.error("Error al completar la visita");
                        }
                    }}
                />
            )}

            {/* Modal para ver comentarios */}
            {mostrarModalComentario && visitaComentario && (
                <VerComentarioModal
                    visita={{
                        id: visitaComentario.id,
                        clienteNombre: visitaComentario.clienteNombre,
                        fecha: visitaComentario.fecha,
                        hora: visitaComentario.hora || '',
                        comentario: visitaComentario.comentario,
                        clasificacion: visitaComentario.clasificacion
                    }}
                    onClose={() => {
                        setMostrarModalComentario(false);
                        setVisitaComentario(null);
                    }}
                />
            )}

            {/* Modal de Filtros */}
            <VisitasFiltersModal
                open={isFiltersOpen}
                onClose={() => setFiltersOpen(false)}
                onApply={handleApplyFilters}
                onReset={handleResetFilters}
                initialFilters={appliedFilters}
                clasificacionOptions={clasificacionOptions}
                clientes={clientes}
                vendedores={[]}
                hideVendedorField={true}
            />
        </div>
    );
}


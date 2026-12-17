'use client';

import { useEffect, useMemo, useState } from 'react';

import Header from '@/components/layout/Header';
import Spinner from '@/components/ui/Spinner';
import VisitasCard from '@/components/visita/VisitasCard';
import VisitasTabla from '@/components/visita/VisitasTabla';
import BotonVolver from '@/components/layout/BotonVolver';
import VerComentarioModal from '@/components/visita/VerComentarioModal';
import { IoFilterSharp } from 'react-icons/io5';

import VisitasFiltersModal from '@/components/visita/VisitasFiltersModal';

import { type VisitasFilters, useVisitas } from '@/hooks/visita/useVisita';
import { useClientes } from '@/hooks/cliente/useClientes';
import { useVendedor } from '@/hooks/vendedor/useVendedor';
import { useAuthGuard } from '@/hooks/auth/useAuthGuard';
import { useConfigStore } from '@/stores/configStore';

const columnas = [
  { key: 'clienteNombre', label: 'Cliente' },
  { key: 'clienteNombreComercio', label: 'Comercio' },
  { key: 'vendedorNombre', label: 'Vendedor' },
  { key: 'clasificacion', label: 'Clasificacion' },
  { key: 'fecha', label: 'Fecha' },
  { key: 'hora', label: 'Horario' },
  { key: 'direccion', label: 'Direccion' },
  { key: 'estado', label: 'Estado' },
  { key: 'comentario', label: 'Comentario' },
];

const CLASIFICACION_FIJAS = ['En proceso', 'Concretada', 'Cotizado', 'Fallida'];

type VisitaFila = {
  id: number;
  clienteNombre: string;
  clienteNombreComercio: string;
  clienteResumen: string;
  vendedorNombre: string;
  clasificacion: string;
  fecha: string;
  hora: string;
   horaInicioRaw?: string | null;
   horaFinRaw?: string | null;
  direccion: string;
  estado: boolean;
  comentario?: string;
};

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

const toArgDateString = (value: string) => {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [year, month, day] = trimmed.split('-');
    return `${day}/${month}/${year}`;
  }
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
    return trimmed;
  }
  return trimmed;
};

const normalizeTime = (value?: string | null) => {
  const trimmed = value?.trim() ?? '';
  if (!trimmed) return '';

  const fullMatch = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (fullMatch) {
    const hours = fullMatch[1].padStart(2, '0');
    const minutes = fullMatch[2];
    return `${hours}:${minutes}`;
  }

  const compactMatch = trimmed.match(/^(\d{1,2})(\d{2})$/);
  if (compactMatch) {
    const hours = compactMatch[1].padStart(2, '0');
    const minutes = compactMatch[2];
    return `${hours}:${minutes}`;
  }

  const hoursOnly = trimmed.match(/^(\d{1,2})$/);
  if (hoursOnly) {
    return `${hoursOnly[1].padStart(2, '0')}:00`;
  }

  return trimmed;
};

const buildHorario = (inicio?: string | null, fin?: string | null) => {
  const start = normalizeTime(inicio);
  const end = normalizeTime(fin);
  if (start && end) return `${start} - ${end}`;
  return start || end;
};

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

const countActiveFilters = (filters: VisitasFilters): number =>
  (Object.keys(filters) as (keyof VisitasFilters)[]).reduce((acc, key) => {
    const value = filters[key];
    if (value === undefined) return acc;
    if (value === null) return acc + 1;
    if (typeof value === 'string') {
      return value.trim() ? acc + 1 : acc;
    }
    if (typeof value === 'number') {
      return Number.isNaN(value) ? acc : acc + 1;
    }
    if (Array.isArray(value)) {
      return value.length > 0 ? acc + 1 : acc;
    }
    return acc + 1;
  }, 0);

export default function VisitasAdmin() {
  const { user } = useAuthGuard('administrador');
  const { itemsPerPage: limit } = useConfigStore(user?.id);

  const [isFiltersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [mostrarModalComentario, setMostrarModalComentario] = useState(false);
  const [visitaComentario, setVisitaComentario] = useState<VisitaFila | null>(null);
  const [filters, setFilters] = useState<VisitasFilters>({});
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { visitas, loading, total, filters: appliedFilters, refetch } = useVisitas(
    { ...filters, ...(debouncedSearch ? { clienteNombre: debouncedSearch } : {}) },
    { page, limit }
  );
  const { vendedores } = useVendedor();

  const maxPage = Math.max(1, Math.ceil(total / limit));
  
  const { clientes } = useClientes();

  // Detectar primer render y desactivar pantalla de carga después de la primera carga
  useMemo(() => {
    if (!loading && isInitialLoading) {
      setIsInitialLoading(false);
    }
  }, [loading, isInitialLoading]);

  const handleApplyFilters = (newFilters: VisitasFilters) => {
    setFilters(newFilters);
    setPage(1); // Resetear a página 1 cuando cambian los filtros
    setFiltersOpen(false);
  };

  const handleResetFilters = () => {
    setFilters({});
  };

  const visitasFormateadas = useMemo<VisitaFila[]>(() => {
    return visitas.map((visita) => {
      const vendedor =
        visita.vendedor ?? vendedores.find((v) => v.id && visita.vendedorId === v.id);

      const fechaOriginal = typeof visita.fecha === 'string' ? visita.fecha : '';
      const fechaFormateada = fechaOriginal ? toArgDateString(fechaOriginal) : '';
      const horaFormateada = buildHorario(visita.hora, visita.horaFin ?? undefined);

      const clienteNombre = visita.cliente
        ? `${visita.cliente.nombre} ${visita.cliente.apellido}`.trim()
        : 'Sin cliente';
      const clienteNombreComercio = visita.cliente?.nombreComercio?.trim() ?? '';
      const clienteResumen = clienteNombreComercio
        ? `${clienteNombre} - ${clienteNombreComercio}`
        : clienteNombre;

      const vendedorNombre = vendedor
        ? `${vendedor.nombre ?? ''} ${vendedor.apellido ?? ''}`.trim() || 'Sin asignar'
        : 'Sin asignar';

      const direccion =
        visita.direccion && visita.direccion.trim()
          ? visita.direccion
          : visita.cliente
          ? [visita.cliente.direccion, visita.cliente.ciudad, visita.cliente.provincia]
              .filter(Boolean)
              .join(', ')
          : '';

      return {
        id: visita.id,
        clienteNombre,
        clienteNombreComercio,
        clienteResumen,
        vendedorNombre,
        clasificacion: visita.clasificacion ?? 'En proceso',
        fecha: fechaFormateada,
        hora: horaFormateada,
        horaInicioRaw: visita.hora ?? null,
        horaFinRaw: visita.horaFin ?? null,
        direccion,
        estado: Boolean(visita.estado),
        comentario: visita.comentario,
      };
    });
  }, [visitas, vendedores]);

  const visitasFiltradas = visitasFormateadas;

  const vendedorIdsFilter = appliedFilters?.vendedorIds;
  const clienteNombreFilter = appliedFilters?.clienteNombre;
  const hasSellerFilter =
    typeof appliedFilters?.vendedorId === 'number' ||
    (Array.isArray(vendedorIdsFilter) && vendedorIdsFilter.length > 0);
  const hasClientFilter =
    typeof appliedFilters?.clienteId === 'number' ||
    (typeof clienteNombreFilter === 'string' && clienteNombreFilter.trim().length > 0);

  const totalMsAdmin = visitasFiltradas.reduce((acc, visita) => {
    const rawStart =
      typeof visita.horaInicioRaw === 'string'
        ? visita.horaInicioRaw
        : typeof visita.hora === 'string'
        ? visita.hora.split('-')[0]?.trim()
        : undefined;
    const rawEnd = typeof visita.horaFinRaw === 'string' ? visita.horaFinRaw : undefined;
    const inicioMs = parseTimeToMs(rawStart);
    const finMs = parseTimeToMs(rawEnd);
    if (Number.isFinite(inicioMs) && Number.isFinite(finMs) && finMs > inicioMs) {
      return acc + (finMs - inicioMs);
    }
    return acc;
  }, 0);

  const showTotalHoras = (hasSellerFilter || hasClientFilter) && totalMsAdmin > 0;
  const totalHHMMAdmin = formatDurationHHMM(totalMsAdmin);

  const appliedFiltersCount = useMemo(
    () => countActiveFilters(appliedFilters),
    [appliedFilters],
  );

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

  // Mostrar pantalla de carga solo en el primer render
  if (isInitialLoading && loading) {
    return <Spinner />;
  }

  return (
    <div className='min-h-screen flex flex-col gap-0 bg-linear-to-b from-white to-gray-200'>
      <Header title='Visitas' />
      <BotonVolver />

      <div className='flex flex-col gap-0 items-center mb-20'>
        <div className="w-full max-w-[1380px] flex justify-center mt-[100px] md:mt-5 bg-neutral-700 md:rounded-t-lg">
          <div
            className="bg-neutral-700/95 rounded-b-lg flex flex-col md:flex-row md:flex-nowrap items-center justify-between px-2 py-2 md:px-8 md:py-4 gap-2 md:gap-0 z-30 fixed top-16 left-0 right-0 w-full md:static md:top-0 md:left-auto md:right-auto md:w-auto"
            style={{ maxWidth: '1380px' }}
          >
            {/* Primera fila en mobile: Filtro y Total visitas centrados */}
            <div className="flex w-full md:w-auto items-center justify-center gap-4 md:gap-8">
              <div className="flex flex-col items-start">
                <span className="shrink-0 text-xs font-semibold text-white md:text-sm">
                  Total visitas: {visitasFiltradas.length}
                </span>
                {showTotalHoras && (
                  <span className="text-xs font-semibold text-white md:text-sm">
                    {`Total horas: ${totalHHMMAdmin} h`}
                  </span>
                )}
              </div>
              <IoFilterSharp 
                className="text-2xl md:text-3xl text-white transition-transform hover:scale-110 cursor-pointer align-middle leading-none" 
                onClick={() => setFiltersOpen(true)}
              />
              {/* Columna izquierda: Totales apilados */}
              
            </div>
            
            {/* Segunda fila en mobile: Buscador ancho */}
            <div className="flex w-full md:w-auto items-center justify-center md:justify-end gap-2 md:mx-4">
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar cliente o comercio"
                className="bg-white text-black px-3 py-2 rounded w-full md:w-[600px] border border-gray-300 text-sm md:text-base"
              />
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
                <VisitasCard
                  key={visita.id}
                  visita={{
                    id: visita.id,
                    clienteNombre: visita.clienteNombre,
                    clienteNombreComercio: visita.clienteNombreComercio,
                    vendedorNombre: visita.vendedorNombre,
                    clasificacion: visita.clasificacion,
                    fecha: visita.fecha,
                    hora: visita.hora,
                    estado: visita.estado,
                    direccion: visita.direccion,
                    comentario: visita.comentario,
                  }}
                  onVerComentario={(row) => {
                    if (!row) return;
                    const visitaParaComentario: VisitaFila = {
                      id: row.id as number,
                      clienteNombre: (row.clienteNombre as string) || '',
                      clienteNombreComercio: row.clienteNombreComercio as string | undefined || '',
                      clienteResumen: '',
                      vendedorNombre: row.vendedorNombre as string | undefined || '',
                      clasificacion: row.clasificacion as string | undefined || '',
                      fecha: (row.fecha as string) || '',
                      hora: row.hora as string | undefined || '',
                      direccion: row.direccion as string | undefined || '',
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
          <div className="hidden md:block w-full max-w-[1380px]">
            <VisitasTabla 
              columns={columnas} 
              data={visitasFiltradas}
              onVerComentario={(row) => {
                const visitaParaComentario: VisitaFila = {
                  id: row.id,
                  clienteNombre: typeof row.clienteNombre === 'string' ? row.clienteNombre : '',
                  clienteNombreComercio: typeof row.clienteNombreComercio === 'string' ? row.clienteNombreComercio : '',
                  clienteResumen: '',
                  vendedorNombre: typeof row.vendedorNombre === 'string' ? row.vendedorNombre : '',
                  clasificacion: typeof row.clasificacion === 'string' ? row.clasificacion : '',
                  fecha: typeof row.fecha === 'string' ? row.fecha : '',
                  hora: typeof row.hora === 'string' ? row.hora : '',
                  direccion: typeof row.direccion === 'string' ? row.direccion : '',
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

      <VisitasFiltersModal
        open={isFiltersOpen}
        onClose={() => setFiltersOpen(false)}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
        initialFilters={appliedFilters}
        clasificacionOptions={clasificacionOptions}
        clientes={clientes}
        vendedores={vendedores}
      />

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
    </div>
  );
}

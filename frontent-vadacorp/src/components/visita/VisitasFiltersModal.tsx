"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { IoClose } from "react-icons/io5";
import { format } from "date-fns";

import FechaPicker from "@/components/ui/FechaPicker";
import { NULL_CLASIFICACION_FILTER_VALUE, type VisitasFilters } from "@/hooks/visita/useVisita";
import type { Admin } from "@/types/Admin";
import type { Cliente } from "@/types/Cliente";

type ClasificacionOptions = {
  includeSinClasificacion: boolean;
  values: string[];
};

type VisitasFiltersModalProps = {
  open: boolean;
  onClose: () => void;
  onApply: (filters: VisitasFilters) => void;
  onReset: () => void;
  initialFilters: VisitasFilters;
  clasificacionOptions: ClasificacionOptions;
  clientes: Cliente[];
  vendedores: Admin[];
  hideVendedorField?: boolean;
};

type FormFilters = {
  clienteId: string;
  vendedorIds: number[];
  vendedorNombre: string;
  estado: string;
  clasificacion: string;
  fechaInicio: Date | null;
  fechaFin: Date | null;
  clienteNombre: string;
  direccion: string;
  clienteProvincia: string;
  clienteCiudad: string;
};

const CLASSIFICATION_BASE = ["En proceso", "Concretada", "Cotizado", "Fallida"];
const MAX_SUGGESTIONS = 8;

const emptyFormFilters: FormFilters = {
  clienteId: "",
  vendedorIds: [],
  vendedorNombre: "",
  estado: "",
  clasificacion: "",
  fechaInicio: null,
  fechaFin: null,
  clienteNombre: "",
  direccion: "",
  clienteProvincia: "",
  clienteCiudad: "",
};

const normalizeText = (value?: string | null) =>
  (value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const hasNormalizedMatch = (haystack?: string | null, needle?: string | null) =>
  normalizeText(haystack).includes(normalizeText(needle));

const parseDateValue = (value?: string | null) => {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [year, month, day] = trimmed.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
    const [day, month, year] = trimmed.split("/").map(Number);
    return new Date(year, month - 1, day);
  }

  return null;
};

const mapFiltersToForm = (filters: VisitasFilters): FormFilters => ({
  clienteId: filters.clienteId ? String(filters.clienteId) : "",
  vendedorIds: Array.isArray(filters.vendedorIds)
    ? filters.vendedorIds.filter((value): value is number => typeof value === "number")
    : filters.vendedorId
      ? [filters.vendedorId]
      : [],
  vendedorNombre: filters.vendedorNombre ?? "",
  estado: filters.estado ?? "",
  clasificacion:
    filters.clasificacion === null
      ? NULL_CLASIFICACION_FILTER_VALUE
      : filters.clasificacion ?? "",
  fechaInicio: parseDateValue(filters.fechaInicio ?? filters.fecha),
  fechaFin: parseDateValue(filters.fechaFin),
  clienteNombre: filters.clienteNombre ?? "",
  direccion: filters.direccion ?? "",
  clienteProvincia: filters.clienteProvincia ?? "",
  clienteCiudad: filters.clienteCiudad ?? "",
});

const formatDateParam = (date: Date | null) => (date ? format(date, "yyyy-MM-dd") : undefined);

const sortLocaleInsensitive = (a: string, b: string) =>
  a.localeCompare(b, "es", { sensitivity: "base" });

export default function VisitasFiltersModal({
  open,
  onClose,
  onApply,
  onReset,
  initialFilters,
  clasificacionOptions,
  clientes,
  vendedores,
  hideVendedorField = false,
}: VisitasFiltersModalProps) {
  const [formFilters, setFormFilters] = useState<FormFilters>(() => mapFiltersToForm(initialFilters));
  const [showClienteSuggestions, setShowClienteSuggestions] = useState(false);
  const [showVendedorList, setShowVendedorList] = useState(false);
  const [showProvinciaSuggestions, setShowProvinciaSuggestions] = useState(false);
  const [showCiudadSuggestions, setShowCiudadSuggestions] = useState(false);
  const [showDireccionSuggestions, setShowDireccionSuggestions] = useState(false);

  useEffect(() => {
    if (open) {
      setFormFilters(mapFiltersToForm(initialFilters));
      setShowClienteSuggestions(false);
      setShowVendedorList(false);
      setShowProvinciaSuggestions(false);
      setShowCiudadSuggestions(false);
      setShowDireccionSuggestions(false);
    }
  }, [initialFilters, open]);

  const classificationValues = useMemo(() => {
    const base = new Set(CLASSIFICATION_BASE);
    clasificacionOptions.values.forEach((value) => {
      if (value) base.add(value);
    });
    return Array.from(base).sort(sortLocaleInsensitive);
  }, [clasificacionOptions.values]);

  const clienteMatches = useMemo(() => {
    const needle = normalizeText(formFilters.clienteNombre);
    const list = needle
      ? clientes.filter((cliente) => {
          const fullName = `${cliente.nombre ?? ""} ${cliente.apellido ?? ""}`;
          return (
            hasNormalizedMatch(fullName, formFilters.clienteNombre) ||
            hasNormalizedMatch(cliente.nombreComercio, formFilters.clienteNombre)
          );
        })
      : clientes;

    return list.slice(0, MAX_SUGGESTIONS);
  }, [clientes, formFilters.clienteNombre]);

  const provinciaOptions = useMemo(() => {
    const set = new Set<string>();
    clientes.forEach((cliente) => {
      if (cliente.provincia) set.add(cliente.provincia);
    });
    return Array.from(set).filter(Boolean).sort(sortLocaleInsensitive);
  }, [clientes]);

  const ciudadOptions = useMemo(() => {
    const set = new Set<string>();
    clientes.forEach((cliente) => {
      if (cliente.ciudad) set.add(cliente.ciudad);
    });
    return Array.from(set).filter(Boolean).sort(sortLocaleInsensitive);
  }, [clientes]);

  const direccionOptions = useMemo(() => {
    const set = new Set<string>();
    clientes.forEach((cliente) => {
      if (cliente.direccion) set.add(cliente.direccion);
    });
    return Array.from(set).filter(Boolean).sort(sortLocaleInsensitive);
  }, [clientes]);

  const filteredProvinciaOptions = useMemo(() => {
    const needle = normalizeText(formFilters.clienteProvincia);
    if (!needle) return provinciaOptions.slice(0, MAX_SUGGESTIONS);
    return provinciaOptions
      .filter((option) => normalizeText(option).includes(needle))
      .slice(0, MAX_SUGGESTIONS);
  }, [provinciaOptions, formFilters.clienteProvincia]);

  const filteredCiudadOptions = useMemo(() => {
    const needle = normalizeText(formFilters.clienteCiudad);
    if (!needle) return ciudadOptions.slice(0, MAX_SUGGESTIONS);
    return ciudadOptions
      .filter((option) => normalizeText(option).includes(needle))
      .slice(0, MAX_SUGGESTIONS);
  }, [ciudadOptions, formFilters.clienteCiudad]);

  const filteredDireccionOptions = useMemo(() => {
    const needle = normalizeText(formFilters.direccion);
    if (!needle) return direccionOptions.slice(0, MAX_SUGGESTIONS);
    return direccionOptions
      .filter((option) => normalizeText(option).includes(needle))
      .slice(0, MAX_SUGGESTIONS);
  }, [direccionOptions, formFilters.direccion]);

  const filteredVendedores = useMemo(() => {
    const needle = normalizeText(formFilters.vendedorNombre);
    const base = needle
      ? vendedores.filter((vendedor) => {
          const fullName = `${vendedor.nombre ?? ""} ${vendedor.apellido ?? ""}`;
          return hasNormalizedMatch(fullName, formFilters.vendedorNombre);
        })
      : vendedores;

    return [...base].sort((a, b) => {
      const nameA = `${a.nombre ?? ""} ${a.apellido ?? ""}`.trim().toLocaleLowerCase("es");
      const nameB = `${b.nombre ?? ""} ${b.apellido ?? ""}`.trim().toLocaleLowerCase("es");
      return nameA.localeCompare(nameB, "es");
    });
  }, [vendedores, formFilters.vendedorNombre]);

  const toggleVendedorId = (id: number) => {
    setFormFilters((prev) => {
      const exists = prev.vendedorIds.includes(id);
      return {
        ...prev,
        vendedorIds: exists
          ? prev.vendedorIds.filter((value) => value !== id)
          : [...prev.vendedorIds, id],
      };
    });
  };

  const handleFieldChange =
    (field: keyof FormFilters) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { value } = event.target;
      setFormFilters((prev) => {
        const next = { ...prev, [field]: value };
        if (field === "clienteNombre") {
          next.clienteId = "";
        }
        // No limpiar vendedorIds cuando se escribe, solo actualizar el texto de búsqueda
        return next;
      });

      const normalizedValue = normalizeText(value);
      if (field === "clienteNombre") {
        setShowClienteSuggestions(Boolean(normalizedValue));
      }
      if (field === "vendedorNombre") {
        setShowVendedorList(true); // Siempre mostrar cuando se escribe
      }
      if (field === "direccion") {
        setShowDireccionSuggestions(Boolean(normalizedValue));
      }
      if (field === "clienteProvincia") {
        setShowProvinciaSuggestions(Boolean(normalizedValue));
      }
      if (field === "clienteCiudad") {
        setShowCiudadSuggestions(Boolean(normalizedValue));
      }
    };

  const handleClienteSelect = (cliente: Cliente) => {
    const fullName = `${cliente.nombre ?? ""} ${cliente.apellido ?? ""}`.trim();
    setFormFilters((prev) => ({
      ...prev,
      clienteId: cliente.id ? String(cliente.id) : "",
      clienteNombre: fullName || prev.clienteNombre,
    }));
    setShowClienteSuggestions(false);
  };

  const handleApply = () => {
    const filters: VisitasFilters = {};

    if (formFilters.clienteId) {
      filters.clienteId = Number(formFilters.clienteId);
    }

    if (formFilters.vendedorIds.length > 0) {
      filters.vendedorIds = Array.from(new Set(formFilters.vendedorIds));
    }

    if (formFilters.vendedorNombre.trim()) {
      filters.vendedorNombre = formFilters.vendedorNombre.trim();
    }

    if (formFilters.estado === "realizada") filters.estado = "realizada";
    if (formFilters.estado === "pendiente") filters.estado = "pendiente";

    const clasificacionValue = formFilters.clasificacion.trim();
    if (clasificacionValue) {
      filters.clasificacion =
        clasificacionValue === NULL_CLASIFICACION_FILTER_VALUE ? null : clasificacionValue;
    }

    const fechaInicioValue = formatDateParam(formFilters.fechaInicio);
    const fechaFinValue = formatDateParam(formFilters.fechaFin);

    if (fechaInicioValue) {
      filters.fechaInicio = fechaInicioValue;
      if (!fechaFinValue) {
        filters.fecha = fechaInicioValue;
      }
    }

    if (fechaFinValue) {
      filters.fechaFin = fechaFinValue;
    }

    if (formFilters.clienteNombre.trim()) {
      filters.clienteNombre = formFilters.clienteNombre.trim();
    }

    if (formFilters.direccion.trim()) {
      filters.direccion = formFilters.direccion.trim();
    }

    if (formFilters.clienteProvincia.trim()) {
      filters.clienteProvincia = formFilters.clienteProvincia.trim();
    }

    if (formFilters.clienteCiudad.trim()) {
      filters.clienteCiudad = formFilters.clienteCiudad.trim();
    }

    onApply(filters);
  };

  const handleReset = () => {
    setFormFilters(mapFiltersToForm({}));
    setShowClienteSuggestions(false);
    setShowVendedorList(false);
    setShowProvinciaSuggestions(false);
    setShowCiudadSuggestions(false);
    setShowDireccionSuggestions(false);
    onReset();
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleApply();
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-[2px] px-4 py-6">
      <div className="relative flex w-full max-w-5xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-neutral-900">Filtros</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-500"
            aria-label="Cerrar filtros"
          >
            <IoClose className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Cliente */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-neutral-700">Cliente</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Nombre o apellido"
                  value={formFilters.clienteNombre}
                  onChange={handleFieldChange("clienteNombre")}
                  onKeyDown={handleInputKeyDown}
                  onFocus={() => {
                    setShowClienteSuggestions(clienteMatches.length > 0);
                  }}
                  onBlur={() => {
                    setTimeout(() => setShowClienteSuggestions(false), 120);
                  }}
                  className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
                  autoComplete="off"
                />
                {showClienteSuggestions && (
                  <div className="absolute left-0 right-0 z-50 mt-1 max-h-60 overflow-auto rounded-md border border-neutral-200 bg-white shadow-lg">
                    {clienteMatches.length > 0 ? (
                      clienteMatches.map((cliente) => {
                        const fullName =
                          `${cliente.nombre ?? ""} ${cliente.apellido ?? ""}`.trim() || "Cliente sin nombre";
                        return (
                          <button
                            type="button"
                            key={cliente.id ?? fullName}
                            className="w-full px-3 py-2 text-left text-sm text-neutral-800 transition-colors hover:bg-neutral-100"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => handleClienteSelect(cliente)}
                          >
                            <div className="font-medium text-neutral-900">{fullName}</div>
                            {cliente.nombreComercio && (
                              <div className="text-xs text-neutral-500">{cliente.nombreComercio}</div>
                            )}
                          </button>
                        );
                      })
                    ) : (
                      <div className="px-3 py-2 text-sm text-neutral-500">Sin resultados</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Vendedor */}
            {!hideVendedorField && (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-neutral-700">Vendedor</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Nombre o apellido"
                    value={formFilters.vendedorNombre}
                    onChange={handleFieldChange("vendedorNombre")}
                    onKeyDown={handleInputKeyDown}
                    onFocus={() => {
                      setShowVendedorList(true);
                    }}
                    onBlur={() => {
                      setTimeout(() => setShowVendedorList(false), 120);
                    }}
                    className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
                    autoComplete="off"
                  />
                  {formFilters.vendedorIds.length > 0 && (
                    <p className="text-xs text-neutral-600 mt-1">
                      {formFilters.vendedorIds
                        .map((id) => {
                          const vendedor = vendedores.find((v) => v.id === id);
                          if (!vendedor) return null;
                          return `${vendedor.nombre ?? ""} ${vendedor.apellido ?? ""}`.trim();
                        })
                        .filter(Boolean)
                        .join(" - ")}
                    </p>
                  )}
                  {showVendedorList && (
                    <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-36 overflow-y-auto rounded-md border border-neutral-200 bg-white shadow-lg">
                      {filteredVendedores.length > 0 ? (
                        filteredVendedores.map((vendedor) => {
                          if (typeof vendedor.id !== "number") {
                            return null;
                          }
                          const vendedorId = vendedor.id;
                          const fullName =
                            `${vendedor.nombre ?? ""} ${vendedor.apellido ?? ""}`.trim() || "Vendedor sin nombre";
                          const checked = formFilters.vendedorIds.includes(vendedorId);
                          return (
                            <label
                              key={vendedorId}
                              className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm text-neutral-800 transition-colors hover:bg-neutral-100"
                            >
                              <input
                                type="checkbox"
                                className="h-4 w-4 rounded border-neutral-300 text-gray-600 focus:ring-gray-500"
                                checked={checked}
                                onChange={() => toggleVendedorId(vendedorId)}
                              />
                              <span>{fullName}</span>
                            </label>
                          );
                        })
                      ) : (
                        <div className="px-3 py-2 text-sm text-neutral-500">Sin vendedores que coincidan</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Clasificacion */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-neutral-700">Clasificacion</label>
              <select
                value={formFilters.clasificacion}
                onChange={handleFieldChange("clasificacion")}
                className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
              >
                <option value="">Todas las clasificaciones</option>
                {classificationValues.map((value) => (
                  <option
                    key={value}
                    value={value === "En proceso" ? NULL_CLASIFICACION_FILTER_VALUE : value}
                  >
                    {value}
                  </option>
                ))}
              </select>
            </div>

            {/* Fecha desde */}
            <FechaPicker
              value={formFilters.fechaInicio}
              onChange={(date) => setFormFilters((prev) => ({ ...prev, fechaInicio: date }))}
              label="Fecha desde"
              className="flex flex-col"
            />

            {/* Fecha hasta */}
            <FechaPicker
              value={formFilters.fechaFin}
              onChange={(date) => setFormFilters((prev) => ({ ...prev, fechaFin: date }))}
              label="Fecha hasta"
              className="flex flex-col"
            />

            {/* Estado (solo desktop) */}
            <div className="hidden flex-col gap-2 md:flex">
              <label className="text-sm font-medium text-neutral-700">Estado</label>
              <select
                value={formFilters.estado}
                onChange={handleFieldChange("estado")}
                className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
              >
                <option value="">Todos los estados</option>
                <option value="realizada">Realizada</option>
                <option value="pendiente">Pendiente</option>
              </select>
            </div>

            {/* Direccion */}
            <div className="relative hidden flex-col gap-2 md:flex">
              <label className="text-sm font-medium text-neutral-700">Direccion</label>
              <input
                type="text"
                value={formFilters.direccion}
                onChange={handleFieldChange("direccion")}
                onKeyDown={handleInputKeyDown}
                onFocus={() => {
                  if (normalizeText(formFilters.direccion)) {
                    setShowDireccionSuggestions(true);
                  }
                }}
                onBlur={() => {
                  setTimeout(() => setShowDireccionSuggestions(false), 120);
                }}
                placeholder="Calle y numero"
                className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
                autoComplete="off"
              />
              {showDireccionSuggestions && filteredDireccionOptions.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-40 mt-1 max-h-36 overflow-auto rounded-md border border-neutral-200 bg-white shadow-lg">
                  {filteredDireccionOptions.map((option) => (
                    <button
                      type="button"
                      key={option}
                      className="w-full px-3 py-2 text-left text-sm text-neutral-800 transition-colors hover:bg-neutral-100"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        setFormFilters((prev) => ({ ...prev, direccion: option }));
                        setShowDireccionSuggestions(false);
                      }}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Provincia */}
            <div className="relative hidden flex-col gap-2 md:flex">
              <label className="text-sm font-medium text-neutral-700">Provincia del cliente</label>
              <input
                type="text"
                value={formFilters.clienteProvincia}
                onChange={handleFieldChange("clienteProvincia")}
                onKeyDown={handleInputKeyDown}
                onFocus={() => {
                  if (normalizeText(formFilters.clienteProvincia)) {
                    setShowProvinciaSuggestions(true);
                  }
                }}
                onBlur={() => {
                  setTimeout(() => setShowProvinciaSuggestions(false), 120);
                }}
                placeholder="Provincia"
                className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
                autoComplete="off"
              />
              {showProvinciaSuggestions && filteredProvinciaOptions.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-40 mt-1 max-h-36 overflow-auto rounded-md border border-neutral-200 bg-white shadow-lg">
                  {filteredProvinciaOptions.map((option) => (
                    <button
                      type="button"
                      key={option}
                      className="w-full px-3 py-2 text-left text-sm text-neutral-800 transition-colors hover:bg-neutral-100"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        setFormFilters((prev) => ({ ...prev, clienteProvincia: option }));
                        setShowProvinciaSuggestions(false);
                      }}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Ciudad */}
            <div className="relative hidden flex-col gap-2 md:flex">
              <label className="text-sm font-medium text-neutral-700">Ciudad del cliente</label>
              <input
                type="text"
                value={formFilters.clienteCiudad}
                onChange={handleFieldChange("clienteCiudad")}
                onKeyDown={handleInputKeyDown}
                onFocus={() => {
                  if (normalizeText(formFilters.clienteCiudad)) {
                    setShowCiudadSuggestions(true);
                  }
                }}
                onBlur={() => {
                  setTimeout(() => setShowCiudadSuggestions(false), 120);
                }}
                placeholder="Ciudad"
                className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
                autoComplete="off"
              />
              {showCiudadSuggestions && filteredCiudadOptions.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-40 mt-1 max-h-36 overflow-auto rounded-md border border-neutral-200 bg-white shadow-lg">
                  {filteredCiudadOptions.map((option) => (
                    <button
                      type="button"
                      key={option}
                      className="w-full px-3 py-2 text-left text-sm text-neutral-800 transition-colors hover:bg-neutral-100"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        setFormFilters((prev) => ({ ...prev, clienteCiudad: option }));
                        setShowCiudadSuggestions(false);
                      }}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-neutral-200 px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleReset}
            className="rounded-md bg-neutral-200 px-4 py-2 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-300"
          >
            Limpiar
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="rounded-md bg-black px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-gray-500"
          >
            Aplicar filtros
          </button>
        </div>
      </div>
    </div>
  );
}

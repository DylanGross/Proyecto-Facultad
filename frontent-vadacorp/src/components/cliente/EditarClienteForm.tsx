'use client';
import React, { useState, useRef } from 'react';
import { ClienteErrores } from '@/hooks/cliente/useValidarCliente';
import { useValidarCliente } from '@/hooks/cliente/useValidarCliente';
import { Cliente } from '../../types/Cliente';
import useAuth from '@/hooks/auth/useAuth';
import { useVendedor } from '@/hooks/vendedor/useVendedor';
import { capitalizarPrimeraLetra } from '@/utils/capitalize';
import AutoCompleteInput from "@/components/ui/AutoCompleteInput";
import toast from 'react-hot-toast';

interface Props {
  initialValues: Cliente;
  onSubmit: (data: Partial<Cliente>) => Promise<void>;
  onClose?: () => void;
  titulo?: string;
  textoBoton?: string;
}

export default function EditarClienteForm({
  initialValues,
  onSubmit,
  onClose,
  titulo = 'Modificar cliente',
  textoBoton = 'Guardar cambios',
}: Props) {
  const [form, setForm] = useState<Partial<Cliente>>(() => {
    return {
      ...initialValues,
      horarioLaboral: initialValues.horarioLaboral && (initialValues.horarioLaboral === 'Normal' || initialValues.horarioLaboral === 'Corrido')
        ? initialValues.horarioLaboral
        : 'Normal',
    };
  });
  const { user, isAdmin } = useAuth();
  const { vendedores } = useVendedor();
  const [errores, setErrores] = useState<ClienteErrores>({});
  const { validar, verificarDuplicados } = useValidarCliente();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const formRef = useRef(form);
  formRef.current = form;

  const verificarEmailYTelefonoDuplicados = async (email: string, telefono: string) => {
    try {
      const { emailDuplicado, telefonoDuplicado } = await verificarDuplicados(
        email,
        telefono,
        initialValues.id
      );
      
      setErrores(prev => ({
        ...prev,
        ...(emailDuplicado && { email: 'Este email ya está registrado.' }),
        ...(telefonoDuplicado && { telefono: 'Este teléfono ya está registrado.' }),
      }));
    } catch (error) {
      console.error('Error al verificar duplicados:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Capitalizar primera letra para campos de texto relevantes
    const camposACapitalizar = ['nombre', 'apellido', 'direccion', 'provincia', 'ciudad', 'nombreComercio'];
    const valorFinal = camposACapitalizar.includes(name) ? capitalizarPrimeraLetra(value) : value;
    
    setForm(f => ({ ...f, [name]: valorFinal }));

    // Limpiar error del campo modificado
    setErrores(prev => ({ ...prev, [name]: undefined }));

    // Validación asíncrona con debounce para email y teléfono
    if (name === 'email' || name === 'telefono') {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      
      timerRef.current = setTimeout(() => {
        const emailActual = name === 'email' ? value : form.email || '';
        const telefonoActual = name === 'telefono' ? value : form.telefono || '';
        
        // Solo verificar si hay al menos teléfono
        if (telefonoActual.trim()) {
          verificarEmailYTelefonoDuplicados(emailActual, telefonoActual);
        }
      }, 300);
    }
  };

  // Nuevo: manejar cambio de tipo de horario

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Detectar cambios comparando initialValues vs estado actual del form
    const camposBasicos = ['nombre', 'apellido', 'email', 'telefono', 'direccion', 'provincia', 'ciudad', 'nombreComercio', 'horarioLaboral', 'vendedorId'] as const;
    const hayCambios = camposBasicos.some(campo => initialValues[campo] !== formRef.current[campo])
      || (initialValues.codigo ?? null) !== (formRef.current.codigo ?? null);

    if (!hayCambios) {
      toast('No se realizaron cambios');
      onClose?.();
      return;
    }

    // Validaciones síncronas
    const nuevosErrores = validar(form, isAdmin());
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    // Verificar duplicados antes de enviar
    if (form.telefono) {
      const { emailDuplicado, telefonoDuplicado } = await verificarDuplicados(
        form.email || '',
        form.telefono,
        initialValues.id
      );

      if (emailDuplicado || telefonoDuplicado) {
        setErrores(prev => ({
          ...prev,
          ...(emailDuplicado && { email: 'Este email ya está registrado.' }),
          ...(telefonoDuplicado && { telefono: 'Este teléfono ya está registrado.' }),
        }));
        return;
      }
    }

    try {
      await onSubmit(formRef.current);
    } catch (err: unknown) {
      const error = err as { message?: string };
      const errorMessage = error?.message || 'Error inesperado al modificar el cliente';
      
      // Determinar qué campo tiene el error según el mensaje
      if (errorMessage.includes('teléfono') || errorMessage.includes('telefono')) {
        setErrores(prev => ({ ...prev, telefono: errorMessage }));
      } else if (errorMessage.includes('email')) {
        setErrores(prev => ({ ...prev, email: errorMessage }));
      } else {
        setErrores({ general: errorMessage });
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white/5 backdrop-blur-[2px] overflow-y-auto">
      <div className="min-h-screen flex items-start justify-center p-4 pt-8">
        <div className="relative max-w-md sm:max-w-2xl md:max-w-5xl lg:max-w-6xl bg-white rounded-2xl p-4 sm:p-8 shadow mt-4">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold focus:outline-none cursor-pointer z-10"
              aria-label="Cerrar"
            >
              ×
            </button>
          )}
          <form onSubmit={handleSubmit} autoComplete="off">
            <h2 className="text-2xl font-bold text-gray-600 mb-6 pr-8">{titulo}</h2>
            <div className="flex flex-wrap gap-x-8 gap-y-4">
              {/* Columna 1 */}
              <div className="flex flex-col flex-1 min-w-[220px] max-w-xs gap-y-4">
                {/* Nombre */}
                <div className="flex flex-col text-gray-400">
                  <label className="text-sm mb-1 font-medium text-gray-700">Nombre *</label>
                  <input
                    name="nombre"
                    placeholder="Nombre"
                    value={form.nombre || ''}
                    onChange={handleChange}
                    className="border-b border-gray-400 focus:border-black outline-none px-1 py-2 bg-transparent text-black w-full"
                    required
                  />
                  <span className="text-red-600 text-xs mt-1 min-h-[18px] block">{errores.nombre || ''}</span>
                </div>
                {/* Apellido */}
                <div className="flex flex-col text-gray-400">
                  <label className="text-sm mb-1 font-medium text-gray-700">Apellido *</label>
                  <input
                    name="apellido"
                    placeholder="Apellido"
                    value={form.apellido || ''}
                    onChange={handleChange}
                    className="border-b border-gray-400 focus:border-black outline-none px-1 py-2 bg-transparent text-black w-full"
                    required
                  />
                  <span className="text-red-600 text-xs mt-1 min-h-[18px] block">{errores.apellido || ''}</span>
                </div>
                {/* Email */}
                <div className="flex flex-col text-gray-400">
                  <label className="text-sm mb-1 font-medium text-gray-700">Email</label>
                  <input
                    name="email"
                    type="email"
                    placeholder="Email"
                    value={form.email || ''}
                    onChange={handleChange}
                    className="border-b border-gray-400 focus:border-black outline-none px-1 py-2 bg-transparent text-black w-full"
                  />
                  <span className="text-red-600 text-xs mt-1 min-h-[18px] block">{errores.email || ''}</span>
                </div>
                {/* Código */}
                <div className="flex flex-col text-gray-400">
                  <label className="text-sm mb-1 font-medium text-gray-700">Código</label>
                  <input
                    name="codigo"
                    type="text"
                    placeholder="Código (máx. 4 dígitos)"
                    value={form.codigo != null ? String(form.codigo) : ''}
                    onChange={e => {
                      const val = e.target.value;
                      setForm(f => ({ ...f, codigo: val === '' ? undefined : Number(val) }));
                    }}
                    className={`border-b outline-none px-1 py-2 bg-transparent text-black w-full ${errores.codigo ? 'border-red-500' : 'border-gray-400 focus:border-black'}`}
                  />
                  <span className="text-red-600 text-xs mt-1 min-h-[18px] block">{errores.codigo || ''}</span>
                </div>
              </div>
              {/* Columna 2 */}
              <div className="flex flex-col flex-1 min-w-[220px] max-w-xs gap-y-4">
                {/* Teléfono */}
                <div className="flex flex-col text-gray-400">
                  <label className="text-sm mb-1 font-medium text-gray-700">Teléfono *</label>
                  <input
                    name="telefono"
                    placeholder="Teléfono"
                    value={form.telefono || ''}
                    onChange={handleChange}
                    className="border-b border-gray-400 focus:border-black outline-none px-1 py-2 bg-transparent text-black w-full"
                    required
                  />
                  <span className="text-red-600 text-xs mt-1 min-h-[18px] block">{errores.telefono || ''}</span>
                </div>
                {/* Nombre de Comercio */}
                <div className="flex flex-col text-gray-400">
                  <label className="text-sm mb-1 font-medium text-gray-700">Nombre del Comercio *</label>
                  <input
                    name="nombreComercio"
                    placeholder="Nombre del Comercio"
                    value={form.nombreComercio || ''}
                    onChange={handleChange}
                    className="border-b border-gray-400 focus:border-black outline-none px-1 py-2 bg-transparent text-black w-full"
                    required
                  />
                  <span className="text-red-600 text-xs mt-1 min-h-[18px] block">{errores.nombreComercio || ''}</span>
                </div>
                {/* Horario Laboral */}
                <div className="flex flex-col text-gray-400">
                  <label className="text-sm mb-1 font-medium text-gray-700">Horario Laboral *</label>
                  <select
                    name="horarioLaboral"
                    value={form.horarioLaboral || 'Normal'}
                    onChange={e => setForm(f => ({ ...f, horarioLaboral: e.target.value }))}
                    className="border-b mt-1 border-gray-400 focus:border-black outline-none px-1 py-2 bg-transparent text-black mb-2 w-full"
                    required
                  >
                    <option value="Normal">Normal</option>
                    <option value="Corrido">Corrido</option>
                  </select>
                  <span className="text-red-600 text-xs mt-1 min-h-[18px] block">{errores.horarioLaboral || ''}</span>
                </div>
                {/* Si es admin, mostrar select de vendedor */}
                {isAdmin() && (
                  <div className="flex flex-col text-gray-400">
                    <label className="text-sm mb-1 font-medium text-gray-700">Vendedor asignado *</label>
                    <select
                      name="vendedorId"
                      value={form.vendedorId}
                      onChange={e => setForm({ ...form, vendedorId: Number(e.target.value) })}
                      className="border-b border-gray-400 focus:border-black outline-none px-1 py-2 bg-transparent text-black w-full"
                      required
                    >
                      <option value="">Selecciona un vendedor</option>
                      {vendedores.map((v: import("@/types/Admin").Admin) => (
                        <option key={v.id} value={v.id}>{v.nombre} {v.apellido}</option>
                      ))}
                    </select>
                    <span className="text-red-600 text-xs mt-1 min-h-[18px] block">{errores.vendedorId || ''}</span>
                  </div>
                )}
              </div>
              {/* Columna 3 */}
              <div className="flex flex-col flex-1 min-w-[220px] max-w-xs gap-y-4">
                {/* Dirección */}
                <div className="flex flex-col text-gray-400">
                  <label className="text-sm mb-1 font-medium text-gray-700">Dirección *</label>
                  <input
                    name="direccion"
                    placeholder="Calle y número"
                    value={form.direccion || ''}
                    onChange={handleChange}
                    className="border-b border-gray-400 focus:border-black outline-none px-1 py-2 bg-transparent text-black w-full"
                    required
                  />
                  <span className="text-red-600 text-xs mt-1 min-h-[18px] block">{errores.direccion || ''}</span>
                </div>
                {/* Provincia */}
                <div className="flex flex-col text-gray-400">
                  <label className="text-sm mb-1 font-medium text-gray-700">Provincia *</label>
                  <AutoCompleteInput
                    value={form.provincia || ''}
                    onSelect={(provincia: string) => {
                      // Si la provincia cambia, limpiar la ciudad para evitar inconsistencias
                      setForm(f => f.provincia !== provincia ? { ...f, provincia, ciudad: '' } : { ...f, provincia });
                    }}
                    placeholder="Provincia"
                    tipo="region"
                  />
                  <span className="text-red-600 text-xs mt-1 min-h-[18px] block">{errores.provincia || ''}</span>
                </div>
                {/* Ciudad */}
                <div className="flex flex-col text-gray-400">
                  <label className="text-sm mb-1 font-medium text-gray-700">Ciudad *</label>
                  <AutoCompleteInput
                    value={form.ciudad || ''}
                    onSelect={(ciudad: string) => setForm(f => ({ ...f, ciudad }))}
                    placeholder={form.provincia ? "Ciudad" : "Primero seleccione una provincia"}
                    tipo="place"
                    provinciaContext={form.provincia || ''}
                    disabled={!form.provincia || form.provincia.trim() === ""}
                  />
                  <span className="text-red-600 text-xs mt-1 min-h-[18px] block">{errores.ciudad || ''}</span>
                </div>
              </div>
            </div>
            <button
              type="submit"
              className="mt-8 w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800 transition-colors text-base sm:text-lg cursor-pointer"
            >
              {textoBoton}
            </button>
            <span className="text-red-600 text-xs mt-4 block">{errores.general || ''}</span>
          </form>
        </div>
      </div>
    </div>
  );
}

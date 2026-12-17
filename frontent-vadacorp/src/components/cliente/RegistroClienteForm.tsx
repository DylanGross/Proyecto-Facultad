'use client';
import React, { useState } from 'react';
import { ClienteErrores } from '@/hooks/cliente/useValidarCliente';
import { useValidarCliente } from '@/hooks/cliente/useValidarCliente';
import { useReactivarCliente } from '@/hooks/cliente/useReactivarCliente';
import { verificarClientesInactivosDuplicados } from '@/utils/verificarClientesDuplicados';
import { Cliente } from '../../types/Cliente';
import useAuth from "@/hooks/auth/useAuth";
import { useVendedor } from "@/hooks/vendedor/useVendedor";
import ClienteInactivoModal from './ClienteInactivoModal';
import ModalConfirmacion from '../ui/ModalConfirmacion';
import { capitalizarPrimeraLetra } from '@/utils/capitalize';

import AutoCompleteInput from "@/components/ui/AutoCompleteInput";

interface ClienteInactivoConVendedor extends Cliente {
  vendedor?: {
    nombre: string;
    apellido: string;
  };
}


interface Props {
  onSubmit: (data: Omit<Cliente, 'id' | 'activo'>) => Promise<void>;
  vendedorId: number;
  onClose?: () => void;
  titulo?: string;
  textoBoton?: string;
  onClienteReactivado?: () => void; // Nuevo callback para actualizar la tabla
}

export default function RegistroClienteForm({
  onSubmit,
  onClose,
  vendedorId,
  titulo = 'Registrar cliente',
  textoBoton = 'Registrar',
  onClienteReactivado,
}: Props) {
  const [form, setForm] = useState<Omit<Cliente, 'id' | 'activo'>>({
    nombre: '',
    apellido: '',
    telefono: '',
    email: '',
    direccion: '',
    provincia: '',
    ciudad: '',
    horarioLaboral: 'Normal',
    nombreComercio: '',
    vendedorId,
  });

  // Nuevo: tipo de horario
  const [tipoHorario, setTipoHorario] = useState<'normal' | 'corrido'>('normal');

  // Hook para obtener vendedores
  const { isAdmin } = useAuth();
  const { vendedores } = useVendedor();

  const [errores, setErrores] = useState<ClienteErrores>({});
  const { validar, validarConDuplicados, verificarDuplicados } = useValidarCliente();

  // Estados para clientes inactivos
  const [clientesInactivos, setClientesInactivos] = useState<ClienteInactivoConVendedor[]>([]);
  const [mostrarModalInactivo, setMostrarModalInactivo] = useState(false);
  const [clienteInactivoSeleccionado, setClienteInactivoSeleccionado] = useState<ClienteInactivoConVendedor | null>(null);
  const { reactivarCliente } = useReactivarCliente();

  // Estados para modales de confirmación
  const [mostrarExito, setMostrarExito] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');

  // Validación en tiempo real para todos los campos
  const handleChange = async (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    // Capitalizar primera letra para campos de texto relevantes
    const camposACapitalizar = ['nombre', 'apellido', 'direccion', 'provincia', 'ciudad', 'nombreComercio'];
    const valorFinal = camposACapitalizar.includes(name) ? capitalizarPrimeraLetra(value) : value;

    const nuevoForm = { ...form, [name]: valorFinal };
    setForm(nuevoForm);

    // Validar todos los campos síncronamente
    const erroresValidacion = validar(nuevoForm, isAdmin());

    // Variable para decidir si mostrar error
    let errorFinal: string | undefined = undefined;

    // Para email, verificar duplicados asíncronamente
    if (name === 'email') {
      if (value.trim().length > 5 && value.includes('@')) {
        const { emailDuplicado } = await verificarDuplicados(value, nuevoForm.telefono || '');
        if (emailDuplicado) {
          // 🔑 DUPLICADO: Siempre mostrar, es crítico
          errorFinal = 'Este email ya está registrado.';
        } else if (value.trim().length > 0) {
          // Si no es duplicado pero tiene contenido, mostrar error de formato si existe
          errorFinal = erroresValidacion.email;
        }

        // Verificar clientes inactivos
        const inactivos = await verificarClientesInactivosDuplicados(value, nuevoForm.telefono || '');
        setClientesInactivos(inactivos);
      } else if (value.trim().length > 0) {
        // Si tiene contenido pero no cumple requisitos para verificar duplicados, mostrar error de formato
        errorFinal = erroresValidacion.email;
      }
      // Si está vacío, no mostrar error (se mostrará en submit)
    } else if (name === 'telefono') {
      if (value.trim().length >= 7) {
        const { telefonoDuplicado } = await verificarDuplicados(nuevoForm.email || '', value);
        if (telefonoDuplicado) {
          // 🔑 DUPLICADO: Siempre mostrar, es crítico
          errorFinal = 'Este teléfono ya está registrado.';
        } else if (value.trim().length > 0) {
          // Si no es duplicado pero tiene contenido, mostrar error de formato si existe
          errorFinal = erroresValidacion.telefono;
        }

        // Verificar clientes inactivos
        const inactivos = await verificarClientesInactivosDuplicados(nuevoForm.email || '', value);
        setClientesInactivos(inactivos);
      } else if (value.trim().length > 0) {
        // Si tiene contenido pero no cumple requisitos para verificar duplicados, mostrar error de formato
        errorFinal = erroresValidacion.telefono;
      }
      // Si está vacío, no mostrar error (se mostrará en submit)
    } else {
      // Para otros campos: solo mostrar error si tiene contenido
      if (value.trim().length > 0) {
        errorFinal = erroresValidacion[name as keyof ClienteErrores];
      }
    }

    // Actualizar errores
    setErrores(prev => {
      const nuevosErrores = { ...prev };

      if (errorFinal) {
        nuevosErrores[name as keyof ClienteErrores] = errorFinal;
      } else {
        delete nuevosErrores[name as keyof ClienteErrores];
      }

      return nuevosErrores;
    });
  };

  const handleTipoHorarioChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value as 'normal' | 'corrido';
    setTipoHorario(value);
    if (value === 'corrido') {
      setForm(f => ({ ...f, horarioLaboral: 'Corrido' }));
    } else {
      setForm(f => ({ ...f, horarioLaboral: 'Normal' }));
    }
  };

  const handleVerClienteInactivo = (cliente: ClienteInactivoConVendedor) => {
    setClienteInactivoSeleccionado(cliente);
    setMostrarModalInactivo(true);
  };

  const handleReactivarCliente = async (clienteId: number) => {
    try {
      const cliente = clientesInactivos.find(c => c.id === clienteId);
      await reactivarCliente({ clienteId });

      // Cerrar TODOS los modales inmediatamente
      setMostrarModalInactivo(false);
      setClienteInactivoSeleccionado(null);
      setClientesInactivos([]);

      // Limpiar el formulario
      setForm({
        nombre: '',
        apellido: '',
        telefono: '',
        email: '',
        direccion: '',
        provincia: '',
        ciudad: '',
        horarioLaboral: 'Normal',
        nombreComercio: '',
        vendedorId: isAdmin() ? 0 : vendedorId,
      });
      setErrores({});

      // Llamar al callback para actualizar la tabla
      if (onClienteReactivado) {
        onClienteReactivado();
      }

      // Pequeño delay para asegurar que los modales se cierren antes de mostrar el éxito
      setTimeout(() => {
        setMensajeExito(`Cliente ${cliente?.nombre} ${cliente?.apellido} reactivado exitosamente`);
        setMostrarExito(true);
      });
    } catch (error) {
      // Cerrar modales antes de mostrar error
      setMostrarModalInactivo(false);
      setClienteInactivoSeleccionado(null);

      const errorMessage = error instanceof Error ? error.message : 'Error al reactivar cliente';
      setTimeout(() => {
        setMensajeExito(errorMessage);
        setMostrarExito(true);
      }, 100);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validar incluyendo verificación de duplicados
    const nuevosErrores = await validarConDuplicados(form, isAdmin());
    setErrores(nuevosErrores);

    // Si hay errores de validación, NO enviar al backend
    if (Object.keys(nuevosErrores).length > 0) {
      return;
    }

    try {
      await onSubmit(form);
      // Solo limpia el formulario si fue exitoso
      setForm({
        nombre: '',
        apellido: '',
        telefono: '',
        email: '',
        direccion: '',
        provincia: '',
        ciudad: '',
        horarioLaboral: 'Normal',
        nombreComercio: '',
        vendedorId: isAdmin() ? 0 : vendedorId,
      });
      setErrores({});
    } catch (err: unknown) {
      // Extraer el mensaje de error del backend
      const error = err as { message?: string };
      const errorMessage = error?.message || '';
      
      // Determinar qué campo tiene el error según el mensaje
      const nuevoErrores: ClienteErrores = {};
      if (errorMessage.includes('teléfono') || errorMessage.includes('telefono')) {
        nuevoErrores.telefono = errorMessage;
      } else if (errorMessage.includes('email')) {
        nuevoErrores.email = errorMessage;
      } else {
        nuevoErrores.general = errorMessage || 'Error al crear el cliente';
      }
      setErrores(nuevoErrores);
    }
  };

  return (
    <>
      {/* Formulario principal - se oculta cuando se muestra el modal de éxito */}
      {!mostrarExito && (
        <div className="fixed inset-0 z-50 bg-white/5 backdrop-blur-[2px] overflow-y-auto">
          <div className="min-h-screen flex items-start justify-center p-4 pt-8">
            <div className="relative w-full max-w-md sm:max-w-2xl md:max-w-5xl lg:max-w-6xl bg-white rounded-2xl p-4 sm:p-8 shadow mt-4">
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
                        value={form.nombre}
                        onChange={handleChange}
                        className={`border-b focus:outline-none px-1 py-2 bg-transparent text-black w-full ${errores.nombre ? 'border-red-500' : 'border-gray-400 focus:border-black'
                          }`}
                      />
                      <span className="text-red-600 text-xs mt-1 h-[36px] block overflow-hidden leading-[18px]">{errores.nombre || ''}</span>
                    </div>
                    {/* Apellido */}
                    <div className="flex flex-col text-gray-400">
                      <label className="text-sm mb-1 font-medium text-gray-700">Apellido *</label>
                      <input
                        name="apellido"
                        placeholder="Apellido"
                        value={form.apellido}
                        onChange={handleChange}
                        className={`border-b focus:outline-none px-1 py-2 bg-transparent text-black w-full ${errores.apellido ? 'border-red-500' : 'border-gray-400 focus:border-black'
                          }`}
                      />
                      <span className="text-red-600 text-xs mt-1 h-[36px] block overflow-hidden leading-[18px]">{errores.apellido || ''}</span>
                    </div>
                    {/* Código */}
                    <div className="flex flex-col text-gray-400">
                      <label className="text-sm mb-1 font-medium text-gray-700">Código</label>
                      <input
                        name="codigo"
                        type="text"
                        placeholder="Código (máx. 4 dígitos)"
                        value={form.codigo ?? ''}
                        onChange={e => {
                          const val = e.target.value;
                          setForm({ ...form, codigo: val === '' ? undefined : Number(val) });
                        }}
                        className={`border-b focus:outline-none px-1 py-2 bg-transparent text-black w-full ${errores.codigo ? 'border-red-500' : 'border-gray-400 focus:border-black'}`}
                      />
                      <span className="text-red-600 text-xs mt-1 h-[36px] block overflow-hidden leading-[18px]">{errores.codigo || ''}</span>
                    </div>
                    {/* Email */}
                    <div className="flex flex-col text-gray-400">
                      <label className="text-sm mb-1 font-medium text-gray-700">Email</label>
                      <input
                        name="email"
                        type="text"
                        placeholder="Email"
                        value={form.email}
                        onChange={handleChange}
                        className={`border-b focus:outline-none px-1 py-2 bg-transparent text-black w-full ${errores.email ? 'border-red-500' : 'border-gray-400 focus:border-black'
                          }`}
                      />
                      <span className="text-red-600 text-xs mt-1 h-[36px] block overflow-hidden leading-[18px]">{errores.email || ''}</span>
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
                        value={form.telefono}
                        onChange={handleChange}
                        className={`border-b focus:outline-none px-1 py-2 bg-transparent text-black w-full ${errores.telefono ? 'border-red-500' : 'border-gray-400 focus:border-black'
                          }`}
                      />
                      <span className="text-red-600 text-xs mt-1 h-[36px] block overflow-hidden leading-[18px]">{errores.telefono || ''}</span>
                    </div>
                    {/* Nombre de Comercio */}
                    <div className="flex flex-col text-gray-400">
                      <label className="text-sm mb-1 font-medium text-gray-700">Nombre del Comercio *</label>
                      <input
                        name="nombreComercio"
                        placeholder="Nombre del Comercio"
                        value={form.nombreComercio}
                        onChange={handleChange}
                        className={`border-b focus:outline-none px-1 py-2 bg-transparent text-black w-full ${errores.nombreComercio ? 'border-red-500' : 'border-gray-400 focus:border-black'
                          }`}
                      />
                      <span className="text-red-600 text-xs mt-1 h-[36px] block overflow-hidden leading-[18px]">{errores.nombreComercio || ''}</span>
                    </div>
                    {/* Horario Laboral */}
                    <div className="flex flex-col text-gray-400">
                      <label className="text-sm mb-1 font-medium text-gray-700">Horario Laboral *</label>
                      <select
                        name="tipoHorario"
                        value={tipoHorario}
                        onChange={handleTipoHorarioChange}
                        className={`border-b mt-1 focus:outline-none px-1 py-2 bg-transparent text-black mb-2 w-full ${errores.horarioLaboral ? 'border-red-500' : 'border-gray-400 focus:border-black'
                          }`}
                      >

                        <option value="normal">Normal</option>
                        <option value="corrido">Corrido</option>
                      </select>
                      <span className="text-red-600 text-xs mt-1 h-[36px] block overflow-hidden leading-[18px]">{errores.horarioLaboral || ''}</span>
                    </div>
                    {/* Si es admin, mostrar select de vendedor */}
                    {isAdmin() && (
                      <div className="flex flex-col text-gray-400">
                        <label className="text-sm mb-1 font-medium text-gray-700">Vendedor asignado *</label>
                        <select
                          name="vendedorId"
                          value={form.vendedorId}
                          onChange={e => {
                            const nuevoForm = { ...form, vendedorId: Number(e.target.value) };
                            setForm(nuevoForm);
                            const erroresValidacion = validar(nuevoForm, isAdmin());
                            setErrores(prev => {
                              const nuevosErrores = { ...prev };
                              if (erroresValidacion.vendedorId) {
                                nuevosErrores.vendedorId = erroresValidacion.vendedorId;
                              } else {
                                delete nuevosErrores.vendedorId;
                              }
                              return nuevosErrores;
                            });
                          }}
                          className={`border-b focus:outline-none px-1 py-2 bg-transparent text-black w-full ${errores.vendedorId ? 'border-red-500' : 'border-gray-400 focus:border-black'
                            }`}
                        >
                          <option value="">Selecciona un vendedor</option>
                          {vendedores.map((v: import("@/types/Admin").Admin) => (
                            <option key={v.id} value={v.id}>{v.nombre} {v.apellido}</option>
                          ))}
                        </select>
                        <span className="text-red-600 text-xs mt-1 h-[36px] block overflow-hidden leading-[18px]">{errores.vendedorId || ''}</span>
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
                        value={form.direccion}
                        onChange={handleChange}
                        className={`border-b focus:outline-none px-1 py-2 bg-transparent text-black w-full ${errores.direccion ? 'border-red-500' : 'border-gray-400 focus:border-black'
                          }`}
                      />
                      <span className="text-red-600 text-xs mt-1 h-[36px] block overflow-hidden leading-[18px]">{errores.direccion || ''}</span>
                    </div>
                    {/* Provincia */}
                    <div className="flex flex-col text-gray-400">
                      <label className="text-sm mb-1 font-medium text-gray-700">Provincia *</label>
                      <AutoCompleteInput
                        value={form.provincia}
                        onSelect={provincia => {
                          // Si la provincia cambia, limpiar la ciudad para evitar inconsistencias
                          const nuevoForm = form.provincia !== provincia
                            ? { ...form, provincia, ciudad: '' }
                            : { ...form, provincia };
                          setForm(nuevoForm);
                          const erroresValidacion = validar(nuevoForm, isAdmin());
                          setErrores(prev => {
                            const nuevosErrores = { ...prev };
                            if (erroresValidacion.provincia) {
                              nuevosErrores.provincia = erroresValidacion.provincia;
                            } else {
                              delete nuevosErrores.provincia;
                            }
                            // Limpiar error de ciudad también si se limpió la ciudad
                            if (form.provincia !== provincia) {
                              delete nuevosErrores.ciudad;
                            }
                            return nuevosErrores;
                          });
                        }}
                        placeholder="Provincia"
                        tipo="region"
                        hasError={!!errores.provincia}
                      />
                      <span className="text-red-600 text-xs mt-1 h-[36px] block overflow-hidden leading-[18px]">{errores.provincia || ''}</span>
                    </div>
                    {/* Ciudad */}
                    <div className="flex flex-col text-gray-400">
                      <label className="text-sm mb-1 font-medium text-gray-700">Ciudad *</label>
                      <AutoCompleteInput
                        value={form.ciudad}
                        onSelect={ciudad => {
                          const nuevoForm = { ...form, ciudad };
                          setForm(nuevoForm);
                          const erroresValidacion = validar(nuevoForm, isAdmin());
                          setErrores(prev => {
                            const nuevosErrores = { ...prev };
                            if (erroresValidacion.ciudad) {
                              nuevosErrores.ciudad = erroresValidacion.ciudad;
                            } else {
                              delete nuevosErrores.ciudad;
                            }
                            return nuevosErrores;
                          });
                        }}
                        placeholder={form.provincia ? "Ciudad" : "Primero seleccione una provincia"}
                        tipo="place"
                        provinciaContext={form.provincia}
                        disabled={!form.provincia || form.provincia.trim() === ""}
                        hasError={!!errores.ciudad}
                      />
                      <span className="text-red-600 text-xs mt-1 h-[36px] block overflow-hidden leading-[18px]">{errores.ciudad || ''}</span>
                    </div>
                  </div>
                </div>

                {/* Mensaje de advertencia sobre clientes inactivos */}
                {clientesInactivos.length > 0 && (
                  <div className="mt-6 bg-orange-50 border-l-4 border-orange-400 p-4 rounded">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm text-orange-800">
                          {clientesInactivos.length === 1
                            ? 'Hay un cliente inactivo que tiene los mismos datos'
                            : `Hay ${clientesInactivos.length} clientes inactivos que tienen datos similares`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleVerClienteInactivo(clientesInactivos[0])}
                        className="ml-4 text-blue-600 hover:text-blue-800 font-semibold text-sm underline focus:outline-none"
                      >
                        Ver
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="mt-8 w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800 transition-colors text-base sm:text-lg cursor-pointer"
                >
                  {textoBoton}
                </button>
              </form>
            </div>
          </div>

          {/* Modal para mostrar cliente inactivo */}
          {mostrarModalInactivo && clienteInactivoSeleccionado && (
            <ClienteInactivoModal
              cliente={clienteInactivoSeleccionado}
              camposDuplicados={{
                email: !!form.email && !!clienteInactivoSeleccionado.email && clienteInactivoSeleccionado.email.toLowerCase() === form.email.toLowerCase(),
                telefono: clienteInactivoSeleccionado.telefono === form.telefono,
              }}
              onReactivar={handleReactivarCliente}
              onCerrar={() => {
                setMostrarModalInactivo(false);
                setClienteInactivoSeleccionado(null);
              }}
            />
          )}
        </div>
      )}

      {/* Modal de éxito - Solo se muestra cuando NO hay otros modales activos */}
      {mostrarExito && !mostrarModalInactivo && (
        <ModalConfirmacion
          titulo="Cliente Reactivado"
          mensaje={mensajeExito}
          textoConfirmar="Aceptar"
          textoCancelar=""
          tipo="exito"
          onConfirmar={() => {
            setMostrarExito(false);
            if (onClose) {
              onClose();
            }
          }}
          onCancelar={() => {
            setMostrarExito(false);
            if (onClose) {
              onClose();
            }
          }}
        />
      )}
    </>
  );
}

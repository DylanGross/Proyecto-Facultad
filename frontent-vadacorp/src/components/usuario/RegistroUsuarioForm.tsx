'use client';
import React, { useState } from 'react';
import { validarCampos, ErroresRegistro } from '../../hooks/usuario/useValidarRegistro';
import { capitalizarPrimeraLetra } from '@/utils/capitalize';
import { verificarEmailDuplicado, verificarTelefonoDuplicado, getMensajeDuplicado } from '@/utils/verificarDuplicados';

type Rol = 'administrador' | 'vendedor';

interface RegistroForm {
  nombre: string;
  apellido: string;
  telefono: string;
  direccion: string;
  mail: string;
  contraseña: string;
  rol: Rol;
}

interface Props {
  onSubmit: (data: RegistroForm) => Promise<void>;
  onClose?: () => void;
  roles: Rol[];
  titulo?: string;
  textoBoton?: string;
}

export default function RegistroUsuarioForm({
  onSubmit,
  onClose,
  roles = ['administrador'],
  titulo = 'Añadir usuario',
  textoBoton = 'Registrar',
}: Props) {
  const [form, setForm] = useState({
    mail: '',
    contraseña: '',
    nombre: '',
    apellido: '',
    telefono: '',
    direccion: '',
    rol: roles[0],
  });
  const [errores, setErrores] = useState<ErroresRegistro>({});
  const emailTimerRef = React.useRef<NodeJS.Timeout | null>(null);
  const telefonoTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Capitalizar primera letra para campos de texto relevantes
    const camposACapitalizar = ['nombre', 'apellido', 'direccion'];
    const valorFinal = camposACapitalizar.includes(name) ? capitalizarPrimeraLetra(value) : value;
    
    setForm({ ...form, [name]: valorFinal });
    
    // Validar en tiempo real mientras escribe (solo validaciones síncronas)
    const validaciones = validarCampos({ [name]: valorFinal });
    
    // Si no hay error para este campo, eliminarlo del estado de errores
    if (Object.keys(validaciones).length === 0) {
      setErrores(prev => {
        const nuevosErrores = { ...prev };
        delete nuevosErrores[name];
        return nuevosErrores;
      });
    } else {
      setErrores(prev => ({ ...prev, ...validaciones }));
    }

    // Validación especial para email: verificar duplicados con debounce
    if (name === 'mail') {
      // Limpiar timer anterior si existe
      if (emailTimerRef.current) {
        clearTimeout(emailTimerRef.current);
      }

      // Crear nuevo timer para verificar duplicados
      emailTimerRef.current = setTimeout(async () => {
        if (valorFinal && valorFinal.trim().length > 0) {
          const validacionesEmail = validarCampos({ mail: valorFinal });
          
          // Solo verificar duplicados si el formato es válido
          if (Object.keys(validacionesEmail).length === 0) {
            const resultado = await verificarEmailDuplicado(valorFinal);
            if (resultado.esDuplicado) {
              setErrores(prev => ({ ...prev, mail: getMensajeDuplicado('email', resultado.esInactivo) }));
            }
          }
        }
      }, 100);
    }

    // Validación especial para teléfono: verificar duplicados con debounce
    if (name === 'telefono') {
      // Limpiar timer anterior si existe
      if (telefonoTimerRef.current) {
        clearTimeout(telefonoTimerRef.current);
      }

      // Crear nuevo timer para verificar duplicados
      telefonoTimerRef.current = setTimeout(async () => {
        if (valorFinal && valorFinal.trim().length > 0) {
          const validacionesTelefono = validarCampos({ telefono: valorFinal });
          
          // Solo verificar duplicados si el formato es válido
          if (Object.keys(validacionesTelefono).length === 0) {
            const resultado = await verificarTelefonoDuplicado(valorFinal);
            if (resultado.esDuplicado) {
              setErrores(prev => ({ ...prev, telefono: getMensajeDuplicado('teléfono', resultado.esInactivo) }));
            }
          }
        }
      }, 100);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validaciones = validarCampos(form);
    if (Object.keys(validaciones).length > 0) {
      setErrores(validaciones);
      return;
    }
    
    // Verificar email duplicado antes de enviar
    const emailDuplicado = await verificarEmailDuplicado(form.mail);
    if (emailDuplicado.esDuplicado) {
      setErrores({ mail: getMensajeDuplicado('email', emailDuplicado.esInactivo) });
      return;
    }

    // Verificar teléfono duplicado antes de enviar
    const telefonoDuplicado = await verificarTelefonoDuplicado(form.telefono);
    if (telefonoDuplicado.esDuplicado) {
      setErrores({ telefono: getMensajeDuplicado('teléfono', telefonoDuplicado.esInactivo) });
      return;
    }
    
    setErrores({});
    try {
      await onSubmit(form);
      
      setForm({
        mail: '',
        contraseña: '',
        nombre: '',
        apellido: '',
        telefono: '',
        direccion: '',
        rol: roles[0],
      });
    } catch (err: unknown) {
        const error = err as { message?: string };
        setErrores({ general: error?.message || "Error inesperado al registrar el usuario" });
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-white/5 backdrop-blur-[2px] px-4">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl p-4 md:p-8 shadow flex flex-col mx-auto mt-8 justify-center max-h-[90vh] overflow-y-auto">

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold focus:outline-none cursor-pointer"
          aria-label="Cerrar"
        >
          ×
        </button>
      )}
      <form
        onSubmit={handleSubmit}

        autoComplete="off"
      >
        <h2 className="text-xl md:text-2xl font-bold text-gray-600 mb-4 md:mb-6">{titulo}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 md:gap-x-8 gap-y-3 md:gap-y-4">
          <div className="flex flex-col text-gray-400">
            <label className="text-sm mb-1 font-medium text-gray-700">Nombre</label>
            <input
              name="nombre"
              placeholder="Nombre"
              value={form.nombre}
              onChange={handleChange}
              className="border-b border-gray-400 focus:border-black outline-none px-1 py-2 bg-transparent text-black"
            />
            <span className="text-red-600 text-xs mt-1 min-h-6 block">
              {errores.nombre || ''}
            </span>
          </div>
          <div className="flex flex-col text-gray-400">
            <label className="text-sm mb-1 font-medium text-gray-700">Apellido</label>
            <input
              name="apellido"
              placeholder="Apellido"
              value={form.apellido}
              onChange={handleChange}
              className="border-b border-gray-400 focus:border-black outline-none px-1 py-2 bg-transparent text-black"
            />
             <span className="text-red-600 text-xs mt-1 min-h-6 block">
              {errores.apellido || ''}
            </span>
          </div>
          <div className="flex flex-col text-gray-400">
            <label className="text-sm mb-1 font-medium text-gray-700">Dirección</label>
            <input
              name="direccion"
              placeholder="Dirección"
              value={form.direccion}
              onChange={handleChange}
              className="border-b border-gray-400 focus:border-black outline-none px-1 py-2 bg-transparent text-black"
            />
            
            <span className="text-red-600 text-xs mt-1 min-h-6 block">
              {errores.direccion || ''}
            </span>
          </div>
          <div className="flex flex-col text-gray-400">
            <label className="text-sm mb-1 font-medium text-gray-700">
              Teléfono
            </label>

            <input
              name="telefono"
              placeholder="Número"
              value={form.telefono}
              onChange={handleChange}
              className="border-b border-gray-400 focus:border-black outline-none px-1 py-2 bg-transparent text-black"
            />
             <span className="text-red-600 text-xs mt-1 min-h-6 block">
              {errores.telefono || ''}
            </span>
          </div>
          <div className="flex flex-col text-gray-400">
            <label className="text-sm mb-1 font-medium text-gray-700">Email</label>
            <input
              name="mail"
              type="text"
              placeholder="Email"
              value={form.mail}
              onChange={handleChange}
              autoComplete="off"
              className="border-b border-gray-400 focus:border-black outline-none px-1 py-2 bg-transparent text-black"
            />
           <span className="text-red-600 text-xs mt-1 min-h-6 block">
              {errores.mail || ''}
            </span>
          </div>
          <div className="flex flex-col text-gray-400">
            <label className="text-sm mb-1 font-medium text-gray-700">Contraseña</label>
            <input
              name="contraseña"
              type="password"
              placeholder="Contraseña"
              value={form.contraseña}
              onChange={handleChange}
              autoComplete="new-password"
              className="border-b border-gray-400 focus:border-black outline-none px-1 py-2 bg-transparent text-black"
            />
           <span className="text-red-600 text-xs mt-1 min-h-6 block">
              {errores.contraseña || ''}
            </span>
          </div>
        </div>
        <div className="flex justify-end mt-4 md:mt-8">
          <button
            type="submit"
            className="bg-black hover:bg-gray-800 text-white font-semibold py-2 px-6 md:px-10 rounded transition-colors cursor-pointer text-sm md:text-base w-full md:w-auto"
          >
            {textoBoton}
          </button>
        </div>

      </form>
      </div>
    </div>
  );
}
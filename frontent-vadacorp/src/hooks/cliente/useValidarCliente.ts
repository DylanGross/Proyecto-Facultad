import { Cliente } from '@/types/Cliente';
import { API_URL } from '@/config/api';
import { mapClientToCliente, type ClientBack } from '@/utils/apiMappers';

export interface ClienteErrores {
  nombre?: string;
  apellido?: string;
  telefono?: string;
  email?: string;
  direccion?: string;
  provincia?: string;
  ciudad?: string;
  horarioLaboral?: string;
  nombreComercio?: string;
  codigo?: string;
  vendedorId?: string;
  general?: string;
}

export function useValidarCliente() {
  // Función para verificar email y teléfono duplicados
  async function verificarDuplicados(email: string, telefono: string, clienteId?: number): Promise<{ emailDuplicado: boolean; telefonoDuplicado: boolean }> {
    try {
      const res = await fetch(`${API_URL}/clients`, {
        credentials: 'include'
      });
      if (!res.ok) return { emailDuplicado: false, telefonoDuplicado: false };
      
      const data = await res.json();
      const clientsBack: ClientBack[] = data.clients || []; // Backend devuelve "clients" en inglés
      const clientes: Cliente[] = clientsBack.map(mapClientToCliente); // Mapear a español
      
      const emailDuplicado = clientes.some(c =>
        c.email?.toLowerCase() === email.toLowerCase() &&
        (!clienteId || c.id !== clienteId)
      );
      
      const telefonoDuplicado = clientes.some(c => 
        c.telefono === telefono && 
        (!clienteId || c.id !== clienteId)
      );
      
      return { emailDuplicado, telefonoDuplicado };
    } catch (error) {
      console.error('Error al verificar duplicados:', error);
      return { emailDuplicado: false, telefonoDuplicado: false };
    }
  }

  function validar(cliente: Partial<Cliente>, isAdmin: boolean = false): ClienteErrores {
    const errores: ClienteErrores = {};
    
    // ===== NOMBRE =====
    if (!cliente.nombre || cliente.nombre.trim().length < 2) {
      errores.nombre = 'El nombre es requerido y debe tener al menos 2 caracteres.';
    } else if (cliente.nombre.trim().length > 50) {
      errores.nombre = 'El nombre no puede tener más de 50 caracteres.';
    } else if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/.test(cliente.nombre.trim())) {
      errores.nombre = 'El nombre solo puede contener letras y espacios.';
    } else if (/^\s|\s$/.test(cliente.nombre)) {
      errores.nombre = 'El nombre no puede tener espacios al inicio o al final.';
    } else if (/\s{2,}/.test(cliente.nombre.trim())) {
      errores.nombre = 'El nombre no puede tener espacios consecutivos.';
    } else if (cliente.nombre === cliente.nombre.toUpperCase() && /[a-zA-Z]/.test(cliente.nombre)) {
      errores.nombre = 'El nombre no puede estar completamente en mayúsculas.';
    }
    
    // ===== APELLIDO =====
    if (!cliente.apellido || cliente.apellido.trim().length < 2) {
      errores.apellido = 'El apellido es requerido y debe tener al menos 2 caracteres.';
    } else if (cliente.apellido.trim().length > 50) {
      errores.apellido = 'El apellido no puede tener más de 50 caracteres.';
    } else if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/.test(cliente.apellido.trim())) {
      errores.apellido = 'El apellido solo puede contener letras y espacios.';
    } else if (/^\s|\s$/.test(cliente.apellido)) {
      errores.apellido = 'El apellido no puede tener espacios al inicio o al final.';
    } else if (/\s{2,}/.test(cliente.apellido.trim())) {
      errores.apellido = 'El apellido no puede tener espacios consecutivos.';
    } else if (cliente.apellido === cliente.apellido.toUpperCase() && /[a-zA-Z]/.test(cliente.apellido)) {
      errores.apellido = 'El apellido no puede estar completamente en mayúsculas.';
    }
    
    // ===== TELÉFONO =====
    if (!cliente.telefono || cliente.telefono.trim().length === 0) {
      errores.telefono = 'El teléfono es requerido.';
    } else {
      const telefonoLimpio = cliente.telefono.trim().replace(/[\s\-\(\)]/g, '');
      if (!/^\d+$/.test(telefonoLimpio)) {
        errores.telefono = 'El teléfono solo puede contener números.';
      } else if (telefonoLimpio.length < 7 || telefonoLimpio.length > 15) {
        errores.telefono = 'El teléfono debe tener entre 7 y 15 dígitos.';
      } else if (/^\s|\s$/.test(cliente.telefono)) {
        errores.telefono = 'El teléfono no puede tener espacios al inicio o al final.';
      }
    }
    
    // ===== EMAIL (opcional) =====
    if (cliente.email && cliente.email.trim().length > 0) {
      const emailLimpio = cliente.email.trim();
      if (emailLimpio.length > 100) {
        errores.email = 'El email no puede tener más de 100 caracteres.';
      } else if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(emailLimpio)) {
        errores.email = 'El email debe tener formato válido (ejemplo@correo.com).';
      } else if (/\.\./.test(emailLimpio) || /__/.test(emailLimpio)) {
        errores.email = 'El email no puede contener puntos o guiones bajos consecutivos.';
      } else if (/^\s|\s$/.test(cliente.email)) {
        errores.email = 'El email no puede tener espacios al inicio o al final.';
      } else if (/\s/.test(emailLimpio)) {
        errores.email = 'El email no puede contener espacios.';
      }
    }
    
    // ===== DIRECCIÓN =====
    if (!cliente.direccion || cliente.direccion.trim().length === 0) {
      errores.direccion = 'La dirección es requerida y debe tener al menos 5 caracteres';
    } else if (cliente.direccion.trim().length < 5) {
      errores.direccion = 'La dirección es requerida y debe tener al menos 5 caracteres';
    } else if (cliente.direccion.trim().length > 50) {
      errores.direccion = 'La dirección no puede tener más de 50 caracteres.';
    } else if (!/^[A-Za-z0-9ÁÉÍÓÚáéíóúÑñ .,#\-°ºª/]+$/.test(cliente.direccion.trim())) {
      errores.direccion = 'La dirección solo puede contener letras, números y símbolos permitidos.';
    } else if (!/\d/.test(cliente.direccion.trim())) {
      errores.direccion = 'La dirección debe contener al menos un número.';
    } else if (/\s{2,}/.test(cliente.direccion)) {
      errores.direccion = 'La dirección no puede tener espacios consecutivos';
    } else if (cliente.direccion === cliente.direccion.toUpperCase() && /[a-zA-Z]/.test(cliente.direccion)) {
      errores.direccion = 'La dirección no puede estar completamente en mayúsculas.';
    }
    
    // ===== NOMBRE DE COMERCIO =====
   if (!cliente.nombreComercio || cliente.nombreComercio.trim().length === 0) {
      errores.nombreComercio = 'El comercio es requerido';
    } else if (cliente.nombreComercio.trim().length < 2) {
      errores.nombreComercio = 'El comercio es requerido y debe tener al menos 2 caracteres';
    } else if (cliente.nombreComercio.trim().length > 50) {
      errores.nombreComercio = 'El comercio no puede tener más de 50 caracteres.';
    } else if (/\s{2,}/.test(cliente.nombreComercio)) {
      errores.nombreComercio = 'El comercio no puede tener espacios consecutivos';
    } else if (cliente.nombreComercio === cliente.nombreComercio.toUpperCase() && /[a-zA-Z]/.test(cliente.nombreComercio)) {
      errores.nombreComercio = 'El nombre de comercio no puede estar completamente en mayúsculas.';
    }
    
    // ===== HORARIO LABORAL =====
    // El horario se selecciona desde un select, siempre será "Normal" o "Corrido"
    // Solo verificamos que no esté vacío (aunque el required del HTML lo previene)
    if (!cliente.horarioLaboral || cliente.horarioLaboral.trim().length === 0) {
      errores.horarioLaboral = 'Debe seleccionar un horario laboral.';
    }
    
    // ===== CÓDIGO (opcional, máximo 4 dígitos) =====
    if (cliente.codigo !== undefined && cliente.codigo !== null) {
      const cod = Number(cliente.codigo);
      if (!Number.isInteger(cod) || cod < 0 || cod > 9999) {
        errores.codigo = 'El código debe ser un número de hasta 4 dígitos (0-9999).';
      }
    }

    // ===== VENDEDOR ID (solo admin) =====
    if (isAdmin && (!cliente.vendedorId || typeof cliente.vendedorId !== 'number' || cliente.vendedorId <= 0)) {
      errores.vendedorId = 'Debe seleccionar un vendedor válido.';
    }
    
    // ===== PROVINCIA =====
    if (!cliente.provincia || cliente.provincia.trim().length < 2) {
      errores.provincia = 'La provincia es requerida.';
    } else if (cliente.provincia.trim().length > 100) {
      errores.provincia = 'La provincia no puede tener más de 100 caracteres.';
    } else if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ .,'-]+$/.test(cliente.provincia.trim())) {
      errores.provincia = 'La provincia solo puede contener letras, espacios y algunos símbolos.';
    }
    
    // ===== CIUDAD =====
    if (!cliente.ciudad || cliente.ciudad.trim().length < 2) {
      errores.ciudad = 'La ciudad es requerida y debe tener al menos 2 caracteres.';
    } else if (cliente.ciudad.trim().length > 100) {
      errores.ciudad = 'La ciudad no puede tener más de 100 caracteres.';
    } else if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ .,'-]+$/.test(cliente.ciudad.trim())) {
      errores.ciudad = 'La ciudad solo puede contener letras, espacios y algunos símbolos.';
    } else if (/^\s|\s$/.test(cliente.ciudad)) {
      errores.ciudad = 'La ciudad no puede tener espacios al inicio o al final.';
    }

    return errores;
  }
  
  // Función asíncrona que incluye validación de duplicados
  async function validarConDuplicados(cliente: Partial<Cliente>, isAdmin: boolean = false, clienteId?: number): Promise<ClienteErrores> {
    // Primero ejecutar validaciones síncronas
    const errores = validar(cliente, isAdmin);
    
    // Si ya hay errores en email o teléfono, no verificar duplicados
    if (errores.email || errores.telefono) {
      return errores;
    }
    
    // Verificar duplicados si hay al menos teléfono
    if (cliente.telefono) {
      const { emailDuplicado, telefonoDuplicado } = await verificarDuplicados(
        cliente.email || '',
        cliente.telefono,
        clienteId
      );

      if (emailDuplicado) {
        errores.email = 'Este email ya está registrado.';
      }
      if (telefonoDuplicado) {
        errores.telefono = 'Este teléfono ya está registrado.';
      }
    }
    
    return errores;
  }
  
  return { validar, validarConDuplicados, verificarDuplicados };
}

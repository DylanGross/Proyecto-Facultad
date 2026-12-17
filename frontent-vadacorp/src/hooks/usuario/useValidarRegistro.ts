// Función general para validar campos de registro
export interface DatosRegistro {
  [key: string]: string;
}

export interface ErroresRegistro {
  [key: string]: string;
}

export function validarCampos(datos: DatosRegistro): ErroresRegistro {
  const errores: ErroresRegistro = {};
  // Validaciones específicas para cada campo
  if ('nombre' in datos) {
    if (!datos.nombre.trim()) {
      errores.nombre = 'El nombre es requerido.';
    } else if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/.test(datos.nombre.trim())) {
      errores.nombre = 'El nombre solo puede contener letras.';
    } else if (datos.nombre.trim().length < 2) {
      errores.nombre = 'El nombre debe tener al menos 2 caracteres.';
    }
  }
  if ('apellido' in datos) {
    if (!datos.apellido.trim()) {
      errores.apellido = 'El apellido es requerido.';
    } else if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/.test(datos.apellido.trim())) {
      errores.apellido = 'El apellido solo puede contener letras.';
    } else if (datos.apellido.trim().length < 2) {
      errores.apellido = 'El apellido debe tener al menos 2 caracteres.';
    } else if (datos.apellido === datos.apellido.toUpperCase() && /[a-zA-Z]/.test(datos.apellido)) {
      errores.apellido = 'El apellido no puede estar completamente en mayúsculas.';
    }
  }
  if ('mail' in datos) {
    if (!datos.mail || datos.mail.trim().length === 0) {
      errores.mail = 'El email es requerido.';
    } else {
      const emailLimpio = datos.mail.trim();
      
      // Validar longitud máxima (50 caracteres)
      if (emailLimpio.length > 50) {
        errores.mail = 'El email no es válido. (Máximo 50 caracteres)';
      }
      // Validar que contenga @
      else if (!emailLimpio.includes('@')) {
        errores.mail = 'El email no es válido. (Debe contener @)';
      }
      // Validar que tenga parte antes del @
      else if (emailLimpio.startsWith('@')) {
        errores.mail = 'El email no es válido. (Debe tener texto antes de @)';
      }
      // Validar que tenga dominio después del @
      else if (!emailLimpio.includes('.') || emailLimpio.split('@')[1]?.indexOf('.') === -1) {
        errores.mail = 'El email no es válido. (Debe tener un dominio válido)';
      }
      // Validar espacios
      else if (/\s/.test(emailLimpio)) {
        errores.mail = 'El email no es válido. (No puede contener espacios)';
      }
      // Validar formato con regex
      else {
        const emailRegex = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;
        if (!emailRegex.test(emailLimpio)) {
          errores.mail = 'El email no es válido. (Formato incorrecto)';
        }
      }
    }
  }
  if ('contraseña' in datos) {
    if (!datos.contraseña || datos.contraseña.trim().length === 0) {
      errores.contraseña = 'La contraseña es requerida';
    } else if (datos.contraseña.length < 8) {
      errores.contraseña = 'La contraseña debe tener al menos 8 caracteres.';
    } else if (datos.contraseña.length > 20) {
      errores.contraseña = 'La contraseña no puede tener más de 20 caracteres.';
    } else if (!/[A-Z]/.test(datos.contraseña)) {
      errores.contraseña = 'La contraseña debe tener al menos una mayúscula.';
    } else if (!/[a-z]/.test(datos.contraseña)) {
      errores.contraseña = 'La contraseña debe tener al menos una minúscula.';
    } else if (!/[0-9]/.test(datos.contraseña)) {
      errores.contraseña = 'La contraseña debe tener al menos un número.';
    } else if (!/[@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?!]/.test(datos.contraseña)) {
      errores.contraseña = 'Debe contener un carácter especial (@#$%, etc.)';
    } else if (/\s/.test(datos.contraseña)) {
      errores.contraseña = 'La contraseña no puede contener espacios.';
    }
  }
  if ('telefono' in datos) {
    if (!datos.telefono.trim()) {
      errores.telefono = 'El teléfono es requerido.';
    } else if (!/^\d{7,15}$/.test(datos.telefono.trim())) {
      errores.telefono = 'El teléfono debe contener solo números (7-15 dígitos).';
    }
  }
  if ('direccion' in datos) {
    if (!datos.direccion.trim()) {
      errores.direccion = 'La dirección es requerida y debe tener al menos 5 caracteres';
    } else if (datos.direccion.trim().length < 5) {
      errores.direccion = 'La dirección es requerida y debe tener al menos 5 caracteres';
    } else if (datos.direccion.trim().length > 50) {
      errores.direccion = 'La dirección no puede tener más de 50 caracteres.';
    } else if (!/^[A-Za-z0-9ÁÉÍÓÚáéíóúÑñ .,#\-°ºª/]+$/.test(datos.direccion.trim())) {
      errores.direccion = 'La dirección solo puede contener letras, números y símbolos permitidos.';
    } else if (!/\d/.test(datos.direccion.trim())) {
      errores.direccion = 'La dirección debe contener al menos un número.';
    } else if (/\s{2,}/.test(datos.direccion)) {
      errores.direccion = 'La dirección no puede tener espacios consecutivos';
    } else if (datos.direccion === datos.direccion.toUpperCase() && /[a-zA-Z]/.test(datos.direccion)) {
      errores.direccion = 'La dirección no puede estar completamente en mayúsculas.';
    }
  }

  // Validación general solo si no hay error específico
  Object.entries(datos).forEach(([campo, valor]) => {
    if (
      typeof valor !== "string" ||
      !valor.trim()
    ) {
      if (!errores[campo]) {
        errores[campo] = "Este campo es obligatorio.";
      }
    }
  });

  return errores;
}
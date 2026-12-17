/**
 * Traducciones de errores del backend
 */

const ERROR_TRANSLATIONS: Record<string, string> = {
  CLIENT_DUPLICATE_PHONE: "El teléfono del cliente ya está en uso",
  CLIENT_DUPLICATE_EMAIL: "El email del cliente ya está en uso",
  CLIENT_INACTIVE_DUPLICATE_PHONE: "Ya existe un cliente inactivo con este teléfono. Podés reactivarlo desde la lista de clientes.",
  CLIENT_INACTIVE_DUPLICATE_EMAIL: "Ya existe un cliente inactivo con este email. Podés reactivarlo desde la lista de clientes.",

  SELLER_DUPLICATE_PHONE: "El teléfono del vendedor ya está en uso",
  SELLER_DUPLICATE_EMAIL: "El email del vendedor ya está en uso",
};

export function translateError(code: string): string {
  return ERROR_TRANSLATIONS[code] || "Ocurrió un error inesperado";
}

/**
 * Capitaliza la primera letra de un texto
 * @param texto - El texto a capitalizar
 * @returns El texto con la primera letra en mayúscula
 */
export const capitalizarPrimeraLetra = (texto: string): string => {
  if (!texto || texto.length === 0) return texto;
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

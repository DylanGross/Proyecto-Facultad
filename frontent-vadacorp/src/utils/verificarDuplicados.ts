import { API_URL } from '@/config/api';

// Estructura del backend (inglés)
interface SellerBack {
    id?: number;
    user?: { email?: string };
    phone?: string;
}

interface ResultadoDuplicado {
    esDuplicado: boolean;
    esInactivo: boolean;
}

/**
 * Obtiene todos los usuarios (solo vendedores, activos e inactivos)
 */
async function obtenerTodosLosUsuarios() {
    try {
        const [resVendedores, resVendedoresInactivos] = await Promise.all([
            fetch(`${API_URL}/sellers`, { credentials: 'include' }),
            fetch(`${API_URL}/sellers/inactive`, { credentials: 'include' })
        ]);

        const vendedoresActivos = resVendedores.ok ? await resVendedores.json() : [];
        const vendedoresInactivos = resVendedoresInactivos.ok ? await resVendedoresInactivos.json() : [];

        return {
            activos: vendedoresActivos,
            inactivos: vendedoresInactivos
        };
    } catch (error) {
        console.error('Error al obtener usuarios:', error);
        return { activos: [], inactivos: [] };
    }
}

/**
 * Verifica si un email está duplicado (en usuarios activos o inactivos)
 * @param email - Email a verificar
 * @param idExcluir - ID del usuario a excluir de la búsqueda (opcional, para edición)
 * @returns Objeto con esDuplicado y esInactivo
 */
export async function verificarEmailDuplicado(
    email: string,
    idExcluir?: number
): Promise<ResultadoDuplicado> {
    try {
        const { activos, inactivos } = await obtenerTodosLosUsuarios();

        // Buscar en activos
        const duplicadoActivo = activos.find(
            (u: SellerBack) =>
                u.id !== idExcluir &&
                u.user?.email &&
                u.user.email.toLowerCase() === email.toLowerCase()
        );

        if (duplicadoActivo) {
            return { esDuplicado: true, esInactivo: false };
        }

        // Buscar en inactivos
        const duplicadoInactivo = inactivos.find(
            (u: SellerBack) =>
                u.id !== idExcluir &&
                u.user?.email &&
                u.user.email.toLowerCase() === email.toLowerCase()
        );

        if (duplicadoInactivo) {
            return { esDuplicado: true, esInactivo: true };
        }

        return { esDuplicado: false, esInactivo: false };
    } catch (error) {
        console.error('Error al verificar email duplicado:', error);
        return { esDuplicado: false, esInactivo: false };
    }
}

/**
 * Verifica si un teléfono está duplicado (en usuarios activos o inactivos)
 * @param telefono - Teléfono a verificar
 * @param idExcluir - ID del usuario a excluir de la búsqueda (opcional, para edición)
 * @returns Objeto con esDuplicado y esInactivo
 */
export async function verificarTelefonoDuplicado(
    telefono: string,
    idExcluir?: number
): Promise<ResultadoDuplicado> {
    try {
        const { activos, inactivos } = await obtenerTodosLosUsuarios();

        // Buscar en activos
        const duplicadoActivo = activos.find(
            (u: SellerBack) =>
                u.id !== idExcluir &&
                u.phone === telefono
        );

        if (duplicadoActivo) {
            return { esDuplicado: true, esInactivo: false };
        }

        // Buscar en inactivos
        const duplicadoInactivo = inactivos.find(
            (u: SellerBack) =>
                u.id !== idExcluir &&
                u.phone === telefono
        );

        if (duplicadoInactivo) {
            return { esDuplicado: true, esInactivo: true };
        }

        return { esDuplicado: false, esInactivo: false };
    } catch (error) {
        console.error('Error al verificar teléfono duplicado:', error);
        return { esDuplicado: false, esInactivo: false };
    }
}

/**
 * Genera el mensaje de error apropiado para duplicados
 */
export function getMensajeDuplicado(campo: 'email' | 'teléfono', esInactivo: boolean): string {
    const campoTexto = campo === 'email' ? 'email' : 'teléfono';
    return esInactivo
        ? `Este ${campoTexto} ya está registrado en un usuario inactivo.`
        : `Este ${campoTexto} ya está registrado.`;
}

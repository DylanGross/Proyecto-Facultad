import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import useAuth from "@/hooks/auth/useAuth";

// Este hook es para manejar la autenticación usando los datos de useAuth
export function useAuthGuard(requiredRole?: string) {
    const router = useRouter();
    const { user, loading } = useAuth();

    useEffect(() => {
        // Si todavía está cargando, esperar
        if (loading) {
            return;
        }

        // Si no hay usuario, redirigir a login
        if (!user) {
            router.push('/login');
            return;
        }

        // Si se requiere un rol específico, verificarlo
        if (requiredRole) {
            const userRole = user.role?.toString().trim().toLowerCase();
            const required = requiredRole.trim().toLowerCase();
            
            // Manejar tanto "admin" como "administrador" como el mismo rol
            const isAdmin = userRole === 'admin' || userRole === 'administrador';
            const requiredIsAdmin = required === 'admin' || required === 'administrador';
            
            // Manejar tanto "seller" como "vendedor" como el mismo rol
            const isSeller = userRole === 'seller' || userRole === 'vendedor';
            const requiredIsSeller = required === 'seller' || required === 'vendedor';
            
            // Verificar que el usuario tenga el rol requerido
            if (requiredIsAdmin && !isAdmin) {
                router.push('/acceso-denegado');
                return;
            }
            
            if (requiredIsSeller && !isSeller) {
                router.push('/acceso-denegado');
                return;
            }
            
            // Si no es admin ni seller requerido, hacer comparación exacta
            if (!requiredIsAdmin && !requiredIsSeller && userRole !== required) {
                router.push('/acceso-denegado');
                return;
            }
        }
    }, [user, loading, router, requiredRole]);

    // Función auxiliar para verificar el rol
    const hasRequiredRole = () => {
        if (!requiredRole || !user?.role) return !requiredRole;
        
        const userRole = user.role.toString().trim().toLowerCase();
        const required = requiredRole.trim().toLowerCase();
        
        // Manejar equivalencias de roles
        const isUserAdmin = userRole === 'admin' || userRole === 'administrador';
        const isUserSeller = userRole === 'seller' || userRole === 'vendedor';
        const requiredIsAdmin = required === 'admin' || required === 'administrador';
        const requiredIsSeller = required === 'seller' || required === 'vendedor';
        
        return (requiredIsAdmin && isUserAdmin) || 
               (requiredIsSeller && isUserSeller) || 
               (userRole === required);
    };

    // Devolver el estado para que los componentes puedan usarlo si necesitan
    return {
        user,
        loading,
        isAuthenticated: !!user,
        hasRequiredRole: hasRequiredRole()
    };
}
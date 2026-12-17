import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/utils/apiClient";
import { mapUserToUserFront, type UserBack, type UserFront } from '@/utils/apiMappers';

interface UseAuthResult {
  user: UserFront | null;
  isAdmin: () => boolean;
  loading: boolean;
  logout: () => Promise<void>;
  refetchUser: () => void;
}

// Clave de consulta para los datos del usuario
const USER_QUERY_KEY = ['user'];

// Función para obtener los datos del usuario
const fetchUser = async (): Promise<UserFront | null> => {
  console.log('🔄 Intentando obtener usuario...');
  
  try {
    const data = await apiClient.get<{ user: UserBack }>('/me');
    console.log('✅ Usuario autenticado (backend):', data.user);
    const mappedUser = data.user ? mapUserToUserFront(data.user) : null;
    console.log('✅ Usuario mapeado (frontend):', mappedUser);
    return mappedUser;
  } catch (e) {
    console.error('❌ Error al obtener usuario:', e);
    
    // No redirigir automáticamente, solo mostrar el mensaje
    if (e instanceof Error && e.message.includes('401')) {
      console.log('🔓 Se requiere autenticación. Ve a /login para iniciar sesión.');
    }
    
    throw e;
  }
};

const useAuth = (): UseAuthResult => {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Obtener los datos del usuario con useQuery y caché
    const {
      data: user = null, // Valor por defecto si es undefined
      isLoading: loading,
      refetch,
    } = useQuery<UserFront | null>({
      queryKey: USER_QUERY_KEY,
      queryFn: fetchUser,
      staleTime: 30 * 60 * 1000, // 30 minutos - los datos se consideran frescos
      gcTime: 60 * 60 * 1000,   // 1 hora - tiempo que permanecen en caché
      retry: (failureCount, error) => {
        // No reintentar si es un error 401 (no autenticado)
        if (error instanceof Error && error.message.includes('401')) {
          return false;
        }
        return failureCount < 2; // Reintentar máximo 2 veces para otros errores
      },
      refetchOnWindowFocus: false, // No refetch al cambiar de ventana
      refetchOnReconnect: true,    // Sí refetch al reconectar
    });

  // Mutación para el logout
  const logoutMutation = useMutation({
    mutationFn: async () => {
      // Llamar al backend para limpiar la cookie
      await apiClient.post('/logout');
    },
    onSuccess: () => {
      // Limpiar localStorage
      localStorage.removeItem('authToken');
      localStorage.removeItem('userData');
      
      // Invalidar la caché del usuario
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
      
      // Redirigir al login
      router.push('/login');
    },
    onError: (error) => {
      console.error('Error durante el logout:', error);
      // Aún así limpiar el estado local y la caché
      localStorage.removeItem('authToken');
      localStorage.removeItem('userData');
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
      router.push('/login');
    },
  });

  const isAdmin = () => user?.role === "admin" || user?.role === "administrador";

  const logout = async () => {
    await logoutMutation.mutateAsync();
  };

  const refetchUser = () => {
    refetch();
  };

  return { user, isAdmin, loading, logout, refetchUser };
};

export default useAuth;

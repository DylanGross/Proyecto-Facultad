import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/utils/apiClient";
import { mapUserToUserFront, type UserBack, type UserFront } from '@/utils/apiMappers';

// Clave de consulta para los datos del usuario (debe coincidir con la de useAuth)
const USER_QUERY_KEY = ['user'];

// Diccionario de mensajes según códigos del backend
const ERROR_MESSAGES: Record<string, string> = {
  'AUTH_INVALID_CREDENTIALS': 'Usuario o contraseña incorrectos',
};

// Función para obtener mensaje de error en español según el código
const getErrorMessage = (code?: string): string => {
  if (!code) return 'Error al iniciar sesión. Intenta nuevamente.';
  return ERROR_MESSAGES[code] || 'Error inesperado. Intenta nuevamente.';
};

// Función para obtener los datos del usuario
const fetchUser = async (): Promise<UserFront | null> => {
  const data = await apiClient.get<{ user: UserBack }>('/me');
  return data.user ? mapUserToUserFront(data.user) : null;
};

export function useLogin() {
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const loginMutation = useMutation({
    mutationFn: async ({ mail, contraseña }: { mail: string; contraseña: string }) => {
      console.log('🔐 Iniciando login con:', { mail, contraseña: contraseña ? '***' : 'VACIO' });
      console.log('📦 Enviando datos de login...');
      
      // Convertir de español a inglés antes de enviar al backend
      const data = await apiClient.post<{ code: string }>('/login', { email: mail, password: contraseña });
      console.log('✅ Login exitoso:', data);
      
      return data;
    },
    onSuccess: async () => {
      // Después del login exitoso, obtener y cachear los datos del usuario
      try {
        console.log('🔄 Obteniendo datos del usuario después del login...');
        const userData = await fetchUser();
        
        // Precargar los datos del usuario en la caché de TanStack Query
        queryClient.setQueryData(USER_QUERY_KEY, userData);
        console.log('✅ Datos del usuario precargados en caché:', userData);
        
        setError(null);
      } catch (err) {
        console.error('❌ Error al obtener datos del usuario después del login:', err);
        // No establecemos error aquí porque el login fue exitoso, solo no pudimos obtener los datos
      }
    },
    onError: (err: unknown) => {
      console.error('💥 Error durante el login:', err);
      
      // Intentar extraer el código de error del backend
      const errorCode = (err as {code?: string; response?: {data?: {code?: string}}})?.code || (err as {code?: string; response?: {data?: {code?: string}}})?.response?.data?.code;
      const errorMessage = getErrorMessage(errorCode);
      
      setError(errorMessage);
    },
  });

  const login = async (mail: string, contraseña: string) => {
    return await loginMutation.mutateAsync({ mail, contraseña });
  };

  return {
    login,
    loading: loginMutation.isPending,
    error,
    isError: loginMutation.isError
  };
}
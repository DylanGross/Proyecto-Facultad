import { API_URL } from '@/config/api';

interface ApiClientOptions extends RequestInit {
  credentials?: RequestCredentials;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: ApiClientOptions = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    // Asegurar que siempre se incluyan las credenciales para manejar cookies
    const defaultOptions: RequestInit = {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    };

    // Combinar opciones por defecto con las proporcionadas
    const mergedOptions: RequestInit = {
      ...defaultOptions,
      ...options,
      headers: {
        ...defaultOptions.headers,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, mergedOptions);

      // Si la respuesta no es exitosa, lanzar un error
      if (!response.ok) {
        const errorText = await response.text();
        let errorData;
        
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText };
        }
        
        // Crear error personalizado que incluya el código del backend
        const error = new Error(errorData.error || errorData.code || `HTTP error! status: ${response.status}`) as Error & { code?: string; response?: { data: unknown } };
        error.code = errorData.code; // Preservar el código de error del backend
        error.response = { data: errorData }; // Mantener compatibilidad con posibles lecturas de response.data
        
        throw error;
      }

      // Si la respuesta no tiene contenido (como en DELETE), retornar null
      if (response.status === 204) {
        return null as T;
      }

      return await response.json();
    } catch (error) {
      console.error('API Client Error:', error);
      throw error;
    }
  }

  async get<T>(endpoint: string, options?: ApiClientOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  async post<T, D = unknown>(
    endpoint: string,
    data?: D,
    options?: ApiClientOptions
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T, D = unknown>(
    endpoint: string,
    data?: D,
    options?: ApiClientOptions
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T, D = unknown>(
    endpoint: string,
    data?: D,
    options?: ApiClientOptions
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string, options?: ApiClientOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }

  // Método para enviar datos como FormData (útil para archivos)
  async postFormData<T>(
    endpoint: string,
    formData: FormData,
    options?: ApiClientOptions
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: formData,
      headers: {
        // No incluir Content-Type para que el navegador lo establezca automáticamente con el boundary correcto
        ...(options?.headers || {}),
      },
    });
  }
}

// Crear una instancia por defecto del cliente
export const apiClient = new ApiClient();

// Exportar la clase por si se necesita crear una instancia con configuración diferente
export { ApiClient };
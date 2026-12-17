# Proxy de API y Cliente de API

Este proyecto implementa un proxy de API para manejar correctamente las cookies de autenticación entre el frontend y el backend.

## Arquitectura

### 1. Proxy de API (`/src/app/api/route.ts`)

El proxy actúa como intermediario entre el frontend y el backend, manejando:

- **Forwarding de cookies**: Las cookies del frontend se reenvían al backend
- **Recepción de cookies**: Las cookies del backend (como las de autenticación) se reenvían al frontend
- **Todos los métodos HTTP**: GET, POST, PUT, DELETE, PATCH
- **Headers personalizados**: Mantiene los headers importantes entre las solicitudes

### 2. Cliente de API (`/src/utils/apiClient.ts`)

Cliente centralizado que asegura que todas las llamadas a la API incluyan:

- `credentials: 'include'` para manejar cookies automáticamente
- Manejo de errores consistente
- Tipos TypeScript para mejor desarrollo
- Métodos convenientes para cada operación HTTP

## Uso del Cliente de API

### Importación

```typescript
import { apiClient } from "@/utils/apiClient";
```

### Métodos disponibles

#### GET
```typescript
const users = await apiClient.get<User[]>('/users');
```

#### POST
```typescript
const newUser = await apiClient.post<User>('/users', { 
  name: 'John', 
  email: 'john@example.com' 
});
```

#### PUT
```typescript
const updatedUser = await apiClient.put<User>('/users/1', { 
  name: 'John Updated' 
});
```

#### PATCH
```typescript
const partialUpdate = await apiClient.patch<User>('/users/1', { 
  email: 'newemail@example.com' 
});
```

#### DELETE
```typescript
await apiClient.delete('/users/1');
```

#### FormData (para archivos)
```typescript
const formData = new FormData();
formData.append('file', file);
formData.append('name', 'document');

const result = await apiClient.postFormData<Result>('/upload', formData);
```

## Flujo de Autenticación

### 1. Login
```typescript
// El frontend envía credenciales al proxy
const loginData = await apiClient.post('/login', { 
  email, 
  password 
});

// El proxy reenvía al backend con cookies
// El backend responde con cookies de autenticación
// El proxy reenvía las cookies al frontend
```

### 2. Solicitudes autenticadas
```typescript
// Las cookies se envían automáticamente con cada solicitud
const userData = await apiClient.get('/me');
const adminData = await apiClient.get('/admin/data');
```

### 3. Logout
```typescript
// El proxy notifica al backend para limpiar cookies
await apiClient.post('/logout');
```

## Configuración

### Variables de entorno
- `NEXT_PUBLIC_API_URL`: URL del backend (ej: `http://localhost:3001`)

### Configuración de API
```typescript
// /src/config/api.ts
export const API_URL = '/api'; // Usa el proxy
export const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
```

## Migración de código existente

### Antes (fetch directo)
```typescript
const res = await fetch(`${API_URL}/users`, {
  method: 'GET',
  credentials: 'include'
});
const data = await res.json();
```

### Después (cliente de API)
```typescript
const data = await apiClient.get<User[]>('/users');
```

## Beneficios

1. **Manejo automático de cookies**: No necesitas preocuparte por las cookies de autenticación
2. **Tipos TypeScript**: Mejor autocompletado y detección de errores
3. **Manejo de errores centralizado**: Respuesta de error consistente
4. **Código más limpio**: Menos boilerplate en cada llamada
5. **Seguridad**: El proxy actúa como capa de seguridad adicional

## Consideraciones importantes

1. **CORS**: El proxy evita problemas de CORS entre frontend y backend
2. **Cookies SameSite**: Asegúrate de que las cookies del backend tengan la configuración correcta
3. **HTTPS**: En producción, usa HTTPS para garantizar la seguridad de las cookies
4. **Debug**: Los logs del proxy ayudan a diagnosticar problemas de autenticación

## Ejemplo completo de hook de autenticación

```typescript
import { useState } from "react";
import { apiClient } from "@/utils/apiClient";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const login = async (email: string, password: string) => {
    try {
      const data = await apiClient.post('/login', { email, password });
      setUser(data.user);
      return data;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await apiClient.post('/logout');
      setUser(null);
    } catch (error) {
      console.error('Logout failed:', error);
      setUser(null); // Limpiar estado local de todos modos
    }
  };

  return { user, login, logout, loading };
}
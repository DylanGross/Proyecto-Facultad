import { NextRequest, NextResponse } from 'next/server';
import { handleDemoRequest } from '@/demo/mockApi';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
// [DEMO TEMPORAL] El proxy usa mocks de forma predeterminada; DEMO_MODE=false habilita el backend real.
const DEMO_MODE = process.env.DEMO_MODE !== 'false';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return handleRequest(request, path);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return handleRequest(request, path);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return handleRequest(request, path);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return handleRequest(request, path);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return handleRequest(request, path);
}

async function handleRequest(request: NextRequest, pathSegments: string[]) {
  if (DEMO_MODE) return handleDemoRequest(request, pathSegments);

  const demoFallbackRequest = new NextRequest(request.clone());

  try {
    // Construir la ruta del backend a partir de los segmentos de la ruta dinámica
    const backendPath = '/' + pathSegments.join('/');
    
    // Obtener la URL de la solicitud actual
    const url = new URL(request.url);
    
    // Construir la URL del backend
    const backendUrl = `${API_URL}${backendPath}${url.search}`;
    
    // Obtener las cookies de la solicitud entrante
    const cookies = request.headers.get('cookie');
    
    // Preparar los headers para la solicitud al backend
    const headers: Record<string, string> = {};
    
    // Si hay cookies, agregarlas a los headers
    if (cookies) {
      headers['Cookie'] = cookies;
    }
    
    // Copiar otros headers importantes
    const requestHeaders = Object.fromEntries(request.headers.entries());
    
    // Excluir headers que no queremos reenviar
    const excludeHeaders = ['host', 'connection', 'accept-encoding', 'content-length'];
    
    for (const [key, value] of Object.entries(requestHeaders)) {
      if (!excludeHeaders.includes(key.toLowerCase()) && !headers[key]) {
        headers[key] = value;
      }
    }
    
    // Obtener el cuerpo de la solicitud si existe
    let body: BodyInit | undefined;
    if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
      // Mantener el content-type original si existe
      if (request.headers.get('content-type')) {
        headers['content-type'] = request.headers.get('content-type')!;
      }
      body = request.body || undefined;
    }
    
    // Realizar la solicitud al backend
    const fetchOptions: RequestInit & { duplex?: 'half' } = {
      method: request.method,
      headers,
      redirect: 'manual', // No seguir redirecciones automáticamente
      credentials: 'include', // Importante para manejar cookies
    };

    // Agregar body solo si existe y especificar duplex para compatibilidad
    if (body) {
      fetchOptions.body = body;
      fetchOptions.duplex = 'half';
    }

    const response = await fetch(backendUrl, fetchOptions);
    // [DEMO TEMPORAL] Permitir navegación de muestra si el backend real no está disponible.
    if (response.status >= 500) return handleDemoRequest(demoFallbackRequest, pathSegments);
    
    // Crear una nueva respuesta para el cliente
    const responseHeaders = new Headers();
    
    // Copiar los headers de la respuesta del backend, especialmente los cookies
    response.headers.forEach((value, key) => {
      // Excluir headers que no queremos reenviar
      const excludeResponseHeaders = [
        'connection',
        'transfer-encoding',
        'content-encoding',
        'content-length',
      ];
      
      if (!excludeResponseHeaders.includes(key.toLowerCase())) {
        // Para las cookies, necesitamos asegurarnos de que se configuren correctamente
        if (key.toLowerCase() === 'set-cookie') {
          // Mantener las cookies tal como vienen del backend
          responseHeaders.append('Set-Cookie', value);
        } else {
          responseHeaders.set(key, value);
        }
      }
    });
    
    // Obtener el cuerpo de la respuesta solo si no es 204 No Content
    let responseBody: string | null = null;
    
    // 204 No Content no debe tener body
    if (response.status !== 204) {
      responseBody = await response.text();
    }
    
    // Crear la respuesta con el cuerpo y headers apropiados
    const nextResponse = new NextResponse(responseBody, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
    });
    
    return nextResponse;
    
  } catch (error) {
    console.error('Proxy error:', error);
    // [DEMO TEMPORAL] Recuperar las vistas con datos locales ante errores de conexión.
    return handleDemoRequest(demoFallbackRequest, pathSegments);
  }
}
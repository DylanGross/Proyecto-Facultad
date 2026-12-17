// [DEMO TEMPORAL] Respuestas locales para navegar la interfaz sin backend ni servicios externos.
import { NextRequest, NextResponse } from 'next/server';

const today = new Date().toISOString().slice(0, 10);

const sellers = [
  { id: 1, firstName: 'Lucía', lastName: 'Morales', phone: '341-555-0101', address: 'Rosario', active: true, userId: 2, user: { email: 'vendedor@demo.local' } },
  { id: 2, firstName: 'Mateo', lastName: 'Ríos', phone: '341-555-0102', address: 'Funes', active: true, userId: 3, user: { email: 'mateo@demo.local' } },
];

const clients = [
  { id: 1, firstName: 'Elena', lastName: 'García', phone: '341-555-0201', email: 'elena@example.test', address: 'Córdoba 1200', province: 'Santa Fe', city: 'Rosario', latitude: -32.9468, longitude: -60.6393, workHours: '09:00 - 17:00', businessName: 'Almacén Central', code: 1001, sellerId: 1, active: true, seller: sellers[0] },
  { id: 2, firstName: 'Tomás', lastName: 'Pérez', phone: '341-555-0202', email: 'tomas@example.test', address: 'San Martín 450', province: 'Santa Fe', city: 'Funes', latitude: -32.9157, longitude: -60.8133, workHours: '08:30 - 16:30', businessName: 'Mercado del Parque', code: 1002, sellerId: 1, active: true, seller: sellers[0] },
  { id: 3, firstName: 'Sofía', lastName: 'López', phone: '342-555-0203', email: 'sofia@example.test', address: 'Belgrano 88', province: 'Santa Fe', city: 'Santa Fe', latitude: -31.6333, longitude: -60.7, workHours: '10:00 - 18:00', businessName: 'Distribuidora Norte', code: 1003, sellerId: 2, active: true, seller: sellers[1] },
];

const visits = [
  { id: 1, date: today, time: '09:30', endTime: '10:00', address: clients[0].address, comment: 'Revisar reposición semanal', classification: 'Venta', status: false, sellerId: 1, clientId: 1, active: true, client: clients[0], seller: sellers[0] },
  { id: 2, date: today, time: '11:00', endTime: '11:30', address: clients[1].address, comment: 'Presentar catálogo', classification: 'Prospecto', status: false, sellerId: 1, clientId: 2, active: true, client: clients[1], seller: sellers[0] },
  { id: 3, date: today, time: '14:00', endTime: '14:30', address: clients[2].address, comment: 'Entrega confirmada', classification: 'Venta', status: true, sellerId: 2, clientId: 3, active: true, client: clients[2], seller: sellers[1] },
];

const admins = [
  { id: 1, firstName: 'Alex', lastName: 'Demo', phone: '341-555-0001', address: 'Rosario', active: true, userId: 1, user: { email: 'admin@demo.local' } },
];

const suggestions = [
  { id: 1, message: 'Priorizar el seguimiento de clientes nuevos esta semana.', date: new Date().toISOString(), adminId: 1, sellerIds: [1, 2], seen: false, seenCount: 0, sellers: sellers.map(({ id, firstName, lastName }) => ({ id, firstName, lastName })), all: true },
];

const userForRole = (role: 'admin' | 'seller') => role === 'seller'
  ? { id: 2, email: 'vendedor@demo.local', role, sellerId: 1 }
  : { id: 1, email: 'admin@demo.local', role, adminId: 1 };

export async function handleDemoRequest(request: NextRequest, pathSegments: string[]) {
  const path = `/${pathSegments.join('/')}`;
  const method = request.method.toUpperCase();
  const url = new URL(request.url);
  const body = ['POST', 'PUT', 'PATCH'].includes(method) ? await request.json().catch(() => ({})) : {};
  const cookieRole = request.cookies.get('demoUser')?.value;

  if (path === '/login' && method === 'POST') {
    const email = String(body.email ?? '').toLowerCase();
    const accounts: Record<string, { password: string; role: 'admin' | 'seller' }> = {
      'admin@demo.local': { password: 'demo123', role: 'admin' },
      'vendedor@demo.local': { password: 'demo123', role: 'seller' },
    };
    const account = accounts[email];
    if (!account || body.password !== account.password) {
      return NextResponse.json({ code: 'AUTH_INVALID_CREDENTIALS' }, { status: 401 });
    }
    const role = account.role;
    const response = NextResponse.json({ code: 'LOGIN_SUCCESS' });
    response.cookies.set('demoUser', role, { httpOnly: true, sameSite: 'lax', path: '/' });
    return response;
  }
  if (path === '/logout' && method === 'POST') {
    const response = NextResponse.json({ message: 'Session closed successfully' });
    response.cookies.delete('demoUser');
    return response;
  }
  if (path === '/me' && method === 'GET') {
    return NextResponse.json({ user: cookieRole ? userForRole(cookieRole === 'seller' ? 'seller' : 'admin') : null });
  }

  if (path === '/clients' && method === 'GET') {
    const term = (url.searchParams.get('search') ?? '').toLowerCase();
    const sellerIds = url.searchParams.getAll('sellerId').map(Number).filter(Number.isFinite);
    const result = clients.filter((client) =>
      (!sellerIds.length || sellerIds.includes(client.sellerId)) &&
      (!term || `${client.firstName} ${client.lastName} ${client.businessName}`.toLowerCase().includes(term))
    );
    return NextResponse.json({ clients: result, total: result.length });
  }
  if (path === '/clients/inactives' || path === '/clients/inactives/duplicates') return NextResponse.json([]);
  if (path.startsWith('/clients/seller/')) {
    const sellerId = Number(path.split('/').at(-1));
    return NextResponse.json(clients.filter((client) => client.sellerId === sellerId));
  }
  if (path.startsWith('/clients/') && method === 'GET') {
    const client = clients.find((item) => item.id === Number(path.split('/').at(-1)));
    return client ? NextResponse.json(client) : NextResponse.json({ error: 'Client not found' }, { status: 404 });
  }
  if (path === '/sellers' && method === 'GET') return NextResponse.json(sellers);
  if (path === '/sellers/inactive' && method === 'GET') return NextResponse.json([]);
  if (path.startsWith('/sellers/') && method === 'GET') {
    const seller = sellers.find((item) => item.id === Number(path.split('/').at(-1)));
    return seller ? NextResponse.json(seller) : NextResponse.json({ error: 'Seller not found' }, { status: 404 });
  }
  if (path === '/admins' && method === 'GET') return NextResponse.json(admins);
  if (path === '/admins/inactivos' && method === 'GET') return NextResponse.json([]);

  if (path === '/visits/stats' && method === 'GET') {
    return NextResponse.json({
      byClassification: [{ classification: 'Venta', count: 2 }, { classification: 'Prospecto', count: 1 }],
      byStatus: { completed: 1, pending: 2 },
      bySeller: [{ sellerId: 1, sellerName: 'Lucía Morales', count: 2 }, { sellerId: 2, sellerName: 'Mateo Ríos', count: 1 }],
    });
  }
  if (path === '/visits' && method === 'GET') return NextResponse.json({ visits, total: visits.length });
  if (path.startsWith('/visits/seller/')) {
    const sellerId = Number(path.split('/').at(-1));
    return NextResponse.json(visits.filter((visit) => visit.sellerId === sellerId));
  }
  if (path.startsWith('/visits/')) {
    const visit = visits.find((item) => item.id === Number(path.split('/').at(-1)));
    return visit ? NextResponse.json(visit) : NextResponse.json({ error: 'Visit not found' }, { status: 404 });
  }
  if (path === '/suggestions' && method === 'GET') return NextResponse.json({ suggestions, total: suggestions.length });
  if (path.startsWith('/suggestions/seller/')) {
    const sellerId = Number(path.split('/')[3]);
    const result = suggestions.filter((item) => item.sellerIds.includes(sellerId));
    return NextResponse.json({ suggestions: result, total: result.length });
  }
  if (path.startsWith('/suggestions/') && method === 'PATCH') return NextResponse.json({ message: 'Suggestion updated' });
  if (path === '/suggestions' && method === 'POST') return NextResponse.json({ id: 99, date: new Date().toISOString(), ...body }, { status: 201 });

  if (method === 'DELETE') return new NextResponse(null, { status: 204 });
  if (['POST', 'PUT', 'PATCH'].includes(method)) return NextResponse.json({ id: 99, ...body });
  return NextResponse.json({ error: 'Demo endpoint not found', path }, { status: 404 });
}
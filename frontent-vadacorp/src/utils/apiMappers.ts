// Mappers para convertir entre nombres en español (frontend) e inglés (backend)

// ============= TYPES =============

// Frontend types (español) - Coinciden con los tipos existentes en /types
export interface VendedorFront {
  id?: number;
  nombre: string;
  apellido: string;
  telefono: string;
  direccion: string;
  usuarioId?: number;
  activo?: boolean;
  usuario?: {
    mail?: string;
  };
}

export interface ClienteFront {
  id: number;
  nombre: string;
  apellido: string;
  telefono: string;
  email?: string;
  direccion: string;
  provincia: string;
  ciudad: string;
  latitud?: number;
  longitud?: number;
  horarioLaboral: string;
  nombreComercio: string;
  codigo?: number;
  vendedorId: number;
  activo: boolean;
  vendedor?: {
    nombre?: string | null;
    apellido?: string | null;
  } | null;
}

export interface VisitaFront {
  id: number;
  fecha: string;
  hora: string;
  horaFin?: string | null;
  direccion: string;
  comentario?: string;
  clasificacion?: string;
  estado: boolean;
  vendedorId: number;
  clienteId: number;
  activo: boolean;
  vendedor?: VendedorFront;
  cliente?: ClienteFront;
}

export interface SugerenciaFront {
  id?: number;
  mensaje: string;
  fecha: string;
  adminId: number;
  vendedorIds?: number[];
  // Para vendedor
  visto?: boolean;
  fechaVisto?: string | null;
  // Para admin
  vistos?: number;
  vendedores?: Array<{ id: number; nombre: string; apellido: string }>;
  todos?: boolean;
}

export interface AdministradorFront {
  id?: number;
  nombre: string;
  apellido: string;
  telefono: string;
  direccion: string;
  usuarioId?: number;
  activo?: boolean;
  usuario?: {
    mail?: string;
  };
}

// Backend types (inglés)
export interface SellerBack {
  id?: number;
  firstName: string;
  lastName: string;
  email?: string;
  password?: string;
  phone: string;
  address: string;
  active?: boolean;
  userId?: number;
  user?: { email: string };
}

export interface ClientBack {
  id?: number;
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  address: string;
  province: string;
  city: string;
  latitude?: number | null;
  longitude?: number | null;
  workHours: string;
  businessName: string;
  code?: number | null;
  sellerId: number;
  active?: boolean;
  seller?: SellerBack;
}

export interface VisitBack {
  id?: number;
  date: string;
  time: string;
  endTime?: string | null;
  address: string;
  comment?: string | null;
  classification?: string | null;
  status: boolean;
  sellerId: number;
  clientId: number;
  client?: ClientBack | null;
  seller?: SellerBack | null;
}

export interface SuggestionBack {
  id?: number;
  message: string;
  date: string;
  adminId: number;
  sellerIds?: number[];
  // Para vendedor
  seen?: boolean;
  seenAt?: string | null;
  // Para admin
  seenCount?: number;
  sellers?: Array<{ id: number; firstName: string; lastName: string }>;
  all?: boolean;
}

export interface AdminBack {
  id?: number;
  firstName: string;
  lastName: string;
  email?: string;
  password?: string;
  phone: string;
  address: string;
  active?: boolean;
  userId?: number;
  user?: { email: string };
}

// ============= VENDEDOR / SELLER =============

// Para crear vendedor (requiere user.email y user.password)
export const mapVendedorToSellerCreate = (vendedor: Partial<VendedorFront> & { usuario?: { mail?: string; contraseña?: string; rol?: string } }): Partial<SellerBack> & { user?: { email: string; password: string } } => ({
  firstName: vendedor.nombre,
  lastName: vendedor.apellido,
  phone: vendedor.telefono,
  address: vendedor.direccion,
  active: vendedor.activo,
  user: vendedor.usuario?.mail && vendedor.usuario?.contraseña ? {
    email: vendedor.usuario.mail,
    password: vendedor.usuario.contraseña
  } : undefined
});

// Para actualizar vendedor (email y password van sueltos)
export const mapVendedorToSellerUpdate = (vendedor: Partial<VendedorFront> & { usuario?: { mail?: string; contraseña?: string; rol?: string } }): Partial<SellerBack> => ({
  firstName: vendedor.nombre,
  lastName: vendedor.apellido,
  email: vendedor.usuario?.mail,
  password: vendedor.usuario?.contraseña,
  phone: vendedor.telefono,
  address: vendedor.direccion,
  active: vendedor.activo
});

// Mantener compatibilidad (usa la versión de update por defecto)
export const mapVendedorToSeller = mapVendedorToSellerUpdate;

export const mapSellerToVendedor = (seller: SellerBack): VendedorFront => ({
  id: seller.id,
  nombre: seller.firstName,
  apellido: seller.lastName,
  telefono: seller.phone,
  direccion: seller.address,
  activo: seller.active ?? true,
  usuarioId: seller.userId,
  usuario: seller.user ? { mail: seller.user.email } : undefined
});

// ============= CLIENTE / CLIENT =============

// Filtros
export interface ClientesFiltersFront {
  vendedorId?: number | number[] | null;
  horario?: string;
  provincia?: string;
  ciudad?: string;
  estado?: string;
  nombre?: string;
}

export interface ClientesFiltersBack {
  sellerId?: number | number[] | null;
  workHours?: string;
  province?: string;
  city?: string;
  status?: string;
  search?: string;
}

export const mapClientesFiltersToBack = (filters: ClientesFiltersFront): ClientesFiltersBack => {
  const mapped: ClientesFiltersBack = {};
  
  if (filters.vendedorId !== undefined) {
    mapped.sellerId = filters.vendedorId;
  }
  if (filters.horario) {
    mapped.workHours = filters.horario;
  }
  if (filters.provincia) {
    mapped.province = filters.provincia;
  }
  if (filters.ciudad) {
    mapped.city = filters.ciudad;
  }
  if (filters.nombre) {
    mapped.search = filters.nombre;
  }
  if (filters.estado) {
    // Mapear valores de estado
    const estadoMap: Record<string, string> = {
      'activos': 'actives',
      'inactivos': 'inactives',
      'todos': 'all'
    };
    mapped.status = estadoMap[filters.estado] || filters.estado;
  }
  
  return mapped;
};

export const mapClienteToClient = (cliente: Partial<ClienteFront>): Partial<ClientBack> => ({
  firstName: cliente.nombre,
  lastName: cliente.apellido,
  email: cliente.email,
  phone: cliente.telefono,
  address: cliente.direccion,
  province: cliente.provincia,
  city: cliente.ciudad,
  latitude: cliente.latitud,
  longitude: cliente.longitud,
  workHours: cliente.horarioLaboral,
  businessName: cliente.nombreComercio,
  code: cliente.codigo ?? null,
  sellerId: cliente.vendedorId,
  active: cliente.activo
});

export const mapClientToCliente = (client: ClientBack): ClienteFront => ({
  id: client.id!,
  nombre: client.firstName,
  apellido: client.lastName,
  email: client.email,
  telefono: client.phone,
  direccion: client.address,
  provincia: client.province,
  ciudad: client.city,
  latitud: client.latitude ?? undefined,
  longitud: client.longitude ?? undefined,
  horarioLaboral: client.workHours,
  nombreComercio: client.businessName,
  codigo: client.code ?? undefined,
  vendedorId: client.sellerId,
  activo: client.active ?? true,
  vendedor: client.seller ? {
    nombre: client.seller.firstName,
    apellido: client.seller.lastName
  } : null
});

// ============= VISITA / VISIT =============

export const mapVisitaToVisit = (visita: Partial<VisitaFront>): Partial<VisitBack> => ({
  date: visita.fecha,
  time: visita.hora,
  endTime: visita.horaFin,
  address: visita.direccion,
  comment: visita.comentario,
  classification: visita.clasificacion,
  status: visita.estado,
  sellerId: visita.vendedorId,
  clientId: visita.clienteId
});

export const mapVisitToVisita = (visit: VisitBack): VisitaFront => ({
  id: visit.id!,
  fecha: visit.date,
  hora: visit.time,
  horaFin: visit.endTime ?? null,
  direccion: visit.address,
  comentario: visit.comment ?? '',
  clasificacion: visit.classification ?? '',
  estado: visit.status,
  vendedorId: visit.sellerId,
  clienteId: visit.clientId,
  activo: true,
  cliente: visit.client ? mapClientToCliente(visit.client) : undefined,
  vendedor: visit.seller ? mapSellerToVendedor(visit.seller) : undefined
});

// ============= SUGERENCIA / SUGGESTION =============

export const mapSugerenciaToSuggestion = (sugerencia: SugerenciaFront): Partial<SuggestionBack> => ({
  message: sugerencia.mensaje,
  date: sugerencia.fecha,
  adminId: sugerencia.adminId,
  sellerIds: sugerencia.vendedorIds
});

export const mapSuggestionToSugerencia = (suggestion: SuggestionBack): SugerenciaFront => ({
  id: suggestion.id,
  mensaje: suggestion.message,
  fecha: suggestion.date,
  adminId: suggestion.adminId,
  // Para vendedor
  visto: suggestion.seen ?? false,
  fechaVisto: suggestion.seenAt ?? null,
  // Para admin
  vistos: suggestion.seenCount,
  vendedores: suggestion.sellers?.map(s => ({
    id: s.id,
    nombre: s.firstName,
    apellido: s.lastName
  })),
  todos: suggestion.all
});

// ============= ADMINISTRADOR / ADMIN =============

// Para crear admin (requiere user.email y user.password)
export const mapAdministradorToAdminCreate = (admin: Partial<AdministradorFront> & { usuario?: { mail?: string; contraseña?: string } }): Partial<AdminBack> & { user?: { email: string; password: string } } => ({
  firstName: admin.nombre,
  lastName: admin.apellido,
  phone: admin.telefono,
  address: admin.direccion,
  active: admin.activo,
  user: admin.usuario?.mail && admin.usuario?.contraseña ? {
    email: admin.usuario.mail,
    password: admin.usuario.contraseña
  } : undefined
});

// Para actualizar admin (email y password van sueltos)
export const mapAdministradorToAdminUpdate = (admin: Partial<AdministradorFront> & { usuario?: { mail?: string; contraseña?: string } }): Partial<AdminBack> => ({
  firstName: admin.nombre,
  lastName: admin.apellido,
  email: admin.usuario?.mail,
  password: admin.usuario?.contraseña,
  phone: admin.telefono,
  address: admin.direccion,
  active: admin.activo
});

// Mantener compatibilidad (usa la versión de update por defecto)
export const mapAdministradorToAdmin = mapAdministradorToAdminUpdate;

export const mapAdminToAdministrador = (admin: AdminBack): AdministradorFront => ({
  id: admin.id,
  nombre: admin.firstName,
  apellido: admin.lastName,
  telefono: admin.phone,
  direccion: admin.address,
  activo: admin.active ?? true,
  usuarioId: admin.userId,
  usuario: admin.user ? { mail: admin.user.email } : undefined
});

// ============= AUTH / USER =============

export interface UserBack {
  id: number;
  email: string;
  role: string;
  adminId?: number | null;
  sellerId?: number | null;
}

export interface UserFront {
  id: number;
  email: string;
  role: string;
  administradorId?: number;
  vendedorId?: number;
}

export const mapUserToUserFront = (user: UserBack): UserFront => ({
  id: user.id,
  email: user.email,
  role: user.role,
  administradorId: user.adminId ?? undefined,
  vendedorId: user.sellerId ?? undefined
});

// ============= VISITAS FILTERS =============

export interface VisitasFiltersFront {
  clienteId?: number;
  vendedorId?: number;
  vendedorIds?: number[];
  estado?: "realizada" | "pendiente";
  clasificacion?: string | null;
  fecha?: string;
  fechaInicio?: string;
  fechaFin?: string;
  hora?: string;
  clienteNombre?: string;
  clienteComercio?: string;
  vendedorNombre?: string;
  direccion?: string;
  comentario?: string;
  clienteProvincia?: string;
  clienteCiudad?: string;
}

export interface VisitasFiltersBack {
  clientId?: number;
  sellerId?: number;
  sellerIds?: number[];
  status?: "completed" | "pending";
  classification?: string | null;
  date?: string;
  dateStart?: string;
  dateEnd?: string;
  time?: string;
  clientName?: string;
  clientBusiness?: string;
  sellerName?: string;
  address?: string;
  comment?: string;
  clientProvince?: string;
  clientCity?: string;
}

export const mapVisitasFiltersToBack = (filters: VisitasFiltersFront): VisitasFiltersBack => {
  const mapped: VisitasFiltersBack = {};

  if (filters.clienteId !== undefined) mapped.clientId = filters.clienteId;
  if (filters.vendedorId !== undefined) mapped.sellerId = filters.vendedorId;
  if (filters.vendedorIds !== undefined) mapped.sellerIds = filters.vendedorIds;
  
  if (filters.estado) {
    mapped.status = filters.estado === "realizada" ? "completed" : "pending";
  }
  
  if (filters.clasificacion !== undefined) mapped.classification = filters.clasificacion;
  if (filters.fecha !== undefined) mapped.date = filters.fecha;
  if (filters.fechaInicio !== undefined) mapped.dateStart = filters.fechaInicio;
  if (filters.fechaFin !== undefined) mapped.dateEnd = filters.fechaFin;
  if (filters.hora !== undefined) mapped.time = filters.hora;
  if (filters.clienteNombre !== undefined) mapped.clientName = filters.clienteNombre;
  if (filters.clienteComercio !== undefined) mapped.clientBusiness = filters.clienteComercio;
  if (filters.vendedorNombre !== undefined) mapped.sellerName = filters.vendedorNombre;
  if (filters.direccion !== undefined) mapped.address = filters.direccion;
  if (filters.comentario !== undefined) mapped.comment = filters.comentario;
  if (filters.clienteProvincia !== undefined) mapped.clientProvince = filters.clienteProvincia;
  if (filters.clienteCiudad !== undefined) mapped.clientCity = filters.clienteCiudad;

  return mapped;
};

export interface Cliente {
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

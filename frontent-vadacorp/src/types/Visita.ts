import { Cliente } from "./Cliente";
import { Admin } from "./Admin";

export interface Visita {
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
  vendedor?: Admin;
  cliente?: Cliente;
}
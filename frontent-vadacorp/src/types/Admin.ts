export interface Admin {
  id?: number;
  nombre: string;
  apellido: string;
  telefono: string;
  direccion: string;
  usuarioId?: number;
  activo?: boolean;
  usuario?: {
    mail?: string;
    contraseña?: string;
  };
}
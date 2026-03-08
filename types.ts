
export interface Guest {
  id: string;
  name: string;
  email: string;
  phone: string;
  idNumber: string;
  // Payment & room fields
  roomId?: string;
  checkIn?: string;
  checkOut?: string;
  totalPrice?: number;
  anticipo?: number;
}

export interface Room {
  id: string;
  number: string;
  type: 'Individual' | 'Doble' | 'Suite' | 'Dormitorio';
  status: 'Disponible' | 'Ocupada' | 'Limpieza' | 'Mantenimiento';
  price: number;
  imageUrl?: string;
}

export interface Reservation {
  id: string;
  guestId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  status: 'Confirmada' | 'Check-in' | 'Check-out' | 'Cancelada';
  totalPrice: number;
}

export interface MaintenanceTask {
  id: string;
  roomId: string;
  description: string;
  priority: 'Baja' | 'Media' | 'Alta';
  status: 'Pendiente' | 'En Progreso' | 'Completado';
  createdAt: string;
}

export type View = 'Dashboard' | 'Calendar' | 'Guests' | 'Rooms' | 'Maintenance' | 'Staff';

export type StaffRole = 'Empleado' | 'Administrador';
export type StaffShift = 'Mañana' | 'Tarde' | 'Noche';

export interface StaffNote {
  id: string;
  text: string;
  createdAt: string;
}

export interface StaffTask {
  id: string;
  title: string;
  done: boolean;
  createdAt: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  phone: string;
  shift: StaffShift;
  notes: StaffNote[];
  tasks: StaffTask[];
}

export interface GroundingSource {
  title: string;
  uri: string;
}

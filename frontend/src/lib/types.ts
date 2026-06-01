export interface Barber {
  id: string;
  name: string;
  specialty: string;
  photoUrl: string | null;
  active: boolean;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  price: string;
  durationMin: number;
  active: boolean;
}

export interface CreateBarberInput {
  name: string;
  specialty: string;
  photoUrl?: string;
}

export interface CreateServiceInput {
  name: string;
  description?: string;
  priceCents: number;
  durationMin: number;
}

export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELLED';

export interface Appointment {
  id: string;
  customerName: string;
  customerPhone: string;
  barberId: string;
  serviceId: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  notes: string | null;
}

export interface ScheduleAppointmentInput {
  customerName: string;
  customerPhone: string;
  barberId: string;
  serviceId: string;
  startsAt: string;
  notes?: string;
}

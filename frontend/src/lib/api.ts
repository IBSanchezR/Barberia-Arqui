import type {
  Appointment,
  Barber,
  CreateBarberInput,
  CreateServiceInput,
  ScheduleAppointmentInput,
  Service,
} from './types';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

/** Error con el mensaje legible que devuelve la API (filtro de dominio). */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    cache: 'no-store',
  });

  if (!res.ok) {
    let message = `Error ${res.status}`;
    try {
      const body = await res.json();
      message = Array.isArray(body.message)
        ? body.message.join(', ')
        : body.message ?? message;
    } catch {
      /* respuesta sin cuerpo JSON */
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  // Barberos
  listBarbers: (onlyActive = true) =>
    request<Barber[]>(`/barbers?onlyActive=${onlyActive}`),

  // Servicios
  listServices: (onlyActive = true) =>
    request<Service[]>(`/services?onlyActive=${onlyActive}`),

  createBarber: (input: CreateBarberInput) =>
    request<Barber>('/barbers', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  deleteBarber: (id: string) =>
    request<void>(`/barbers/${id}`, {
      method: 'DELETE',
    }),

  createService: (input: CreateServiceInput) =>
    request<Service>('/services', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  deleteService: (id: string) =>
    request<void>(`/services/${id}`, {
      method: 'DELETE',
    }),

  // Citas
  listAppointments: () => request<Appointment[]>('/appointments'),

  scheduleAppointment: (input: ScheduleAppointmentInput) =>
    request<Appointment>('/appointments', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  cancelAppointment: (id: string) =>
    request<Appointment>(`/appointments/${id}/cancel`, { method: 'PATCH' }),

  confirmAppointment: (id: string) =>
    request<Appointment>(`/appointments/${id}/confirm`, { method: 'PATCH' }),

  completeAppointment: (id: string) =>
    request<Appointment>(`/appointments/${id}/complete`, { method: 'PATCH' }),
};

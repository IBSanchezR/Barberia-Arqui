/** Estados del ciclo de vida de una cita. */
export enum AppointmentStatus {
  PENDING = 'PENDING', // creada, a la espera de confirmación
  CONFIRMED = 'CONFIRMED', // confirmada por la barbería
  COMPLETED = 'COMPLETED', // el servicio se realizó
  CANCELLED = 'CANCELLED', // anulada por cliente o barbería
}

/** Transiciones de estado permitidas (máquina de estados del dominio). */
export const ALLOWED_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  [AppointmentStatus.PENDING]: [AppointmentStatus.CONFIRMED, AppointmentStatus.CANCELLED],
  [AppointmentStatus.CONFIRMED]: [AppointmentStatus.COMPLETED, AppointmentStatus.CANCELLED],
  [AppointmentStatus.COMPLETED]: [],
  [AppointmentStatus.CANCELLED]: [],
};

import { Appointment } from './appointment';

export const APPOINTMENT_REPOSITORY = Symbol('APPOINTMENT_REPOSITORY');

/** Puerto de salida para la persistencia de citas. */
export interface AppointmentRepository {
  save(appointment: Appointment): Promise<void>;
  findById(id: string): Promise<Appointment | null>;
  findAll(): Promise<Appointment[]>;

  /**
   * Devuelve las citas (que bloquean agenda) de un barbero que se solapan
   * con el intervalo [from, to). Base de la regla anti doble-reserva.
   */
  findOverlapping(barberId: string, from: Date, to: Date): Promise<Appointment[]>;
}

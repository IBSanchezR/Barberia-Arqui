import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import {
  BusinessRuleException,
  NotFoundDomainException,
} from '@shared/domain/domain.exception';
import {
  BARBER_REPOSITORY,
  BarberRepository,
} from '@modules/barbers/domain/barber.repository';
import {
  SERVICE_REPOSITORY,
  ServiceRepository,
} from '@modules/services/domain/service.repository';
import { Appointment } from '../domain/appointment';
import {
  APPOINTMENT_REPOSITORY,
  AppointmentRepository,
} from '../domain/appointment.repository';

export interface ScheduleAppointmentCommand {
  customerName: string;
  customerPhone: string;
  barberId: string;
  serviceId: string;
  startsAt: string; // ISO 8601
  notes?: string;
}

/**
 * Servicio de aplicación de Citas. Coordina los puertos de barberos,
 * servicios y citas para aplicar las reglas de negocio de la agenda.
 */
@Injectable()
export class AppointmentService {
  constructor(
    @Inject(APPOINTMENT_REPOSITORY)
    private readonly appointments: AppointmentRepository,
    @Inject(BARBER_REPOSITORY)
    private readonly barbers: BarberRepository,
    @Inject(SERVICE_REPOSITORY)
    private readonly services: ServiceRepository,
  ) {}

  /**
   * Agenda una cita aplicando todas las reglas:
   * - el barbero existe y está activo,
   * - el servicio existe y está activo,
   * - no hay solapamiento con otra cita del mismo barbero,
   * - la fecha no es pasada (validado en el dominio).
   */
  async schedule(command: ScheduleAppointmentCommand): Promise<Appointment> {
    const barber = await this.barbers.findById(command.barberId);
    if (!barber) {
      throw new NotFoundDomainException(`No existe el barbero ${command.barberId}.`);
    }
    if (!barber.active) {
      throw new BusinessRuleException('El barbero no está disponible actualmente.');
    }

    const service = await this.services.findById(command.serviceId);
    if (!service) {
      throw new NotFoundDomainException(`No existe el servicio ${command.serviceId}.`);
    }
    if (!service.active) {
      throw new BusinessRuleException('El servicio no está disponible actualmente.');
    }

    const appointment = Appointment.schedule({
      id: randomUUID(),
      customerName: command.customerName,
      customerPhone: command.customerPhone,
      barberId: command.barberId,
      serviceId: command.serviceId,
      startsAt: new Date(command.startsAt),
      durationMin: service.durationMin,
      notes: command.notes ?? null,
      now: new Date(),
    });

    // Regla anti doble-reserva: ningún solapamiento para ese barbero.
    const overlapping = await this.appointments.findOverlapping(
      appointment.barberId,
      appointment.startsAt,
      appointment.endsAt,
    );
    if (overlapping.some((a) => a.blocksSchedule)) {
      throw new BusinessRuleException(
        'El barbero ya tiene una cita en ese horario. Elige otro horario.',
      );
    }

    await this.appointments.save(appointment);
    return appointment;
  }

  findAll(): Promise<Appointment[]> {
    return this.appointments.findAll();
  }

  async getById(id: string): Promise<Appointment> {
    const appointment = await this.appointments.findById(id);
    if (!appointment) {
      throw new NotFoundDomainException(`No existe la cita ${id}.`);
    }
    return appointment;
  }

  async confirm(id: string): Promise<Appointment> {
    const appointment = await this.getById(id);
    appointment.confirm();
    await this.appointments.save(appointment);
    return appointment;
  }

  async complete(id: string): Promise<Appointment> {
    const appointment = await this.getById(id);
    appointment.complete();
    await this.appointments.save(appointment);
    return appointment;
  }

  async cancel(id: string): Promise<Appointment> {
    const appointment = await this.getById(id);
    appointment.cancel();
    await this.appointments.save(appointment);
    return appointment;
  }
}

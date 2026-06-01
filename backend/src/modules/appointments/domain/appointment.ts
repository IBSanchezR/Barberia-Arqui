import {
  BusinessRuleException,
  InvalidInputDomainException,
} from '@shared/domain/domain.exception';
import { ALLOWED_TRANSITIONS, AppointmentStatus } from './appointment-status';

export interface AppointmentProps {
  id: string;
  customerName: string;
  customerPhone: string;
  barberId: string;
  serviceId: string;
  startsAt: Date;
  endsAt: Date;
  status: AppointmentStatus;
  notes: string | null;
}

/**
 * Entidad de dominio Cita. Es el agregado central de la barbería.
 * Conoce sus reglas: la hora de fin se deriva de la duración del servicio,
 * no se puede reservar en el pasado y las transiciones de estado son válidas.
 */
export class Appointment {
  private constructor(private props: AppointmentProps) {}

  /**
   * Crea una nueva cita. `endsAt` se calcula automáticamente a partir de
   * `startsAt` + la duración del servicio (en minutos).
   */
  static schedule(params: {
    id: string;
    customerName: string;
    customerPhone: string;
    barberId: string;
    serviceId: string;
    startsAt: Date;
    durationMin: number;
    notes?: string | null;
    now: Date;
  }): Appointment {
    const customerName = params.customerName?.trim();
    if (!customerName) {
      throw new InvalidInputDomainException('El nombre del cliente es obligatorio.');
    }
    const customerPhone = params.customerPhone?.trim();
    if (!customerPhone) {
      throw new InvalidInputDomainException('El teléfono del cliente es obligatorio.');
    }
    if (Number.isNaN(params.startsAt.getTime())) {
      throw new InvalidInputDomainException('La fecha/hora de la cita no es válida.');
    }
    if (params.startsAt.getTime() <= params.now.getTime()) {
      throw new BusinessRuleException('No se puede reservar una cita en el pasado.');
    }

    const endsAt = new Date(params.startsAt.getTime() + params.durationMin * 60_000);

    return new Appointment({
      id: params.id,
      customerName,
      customerPhone,
      barberId: params.barberId,
      serviceId: params.serviceId,
      startsAt: params.startsAt,
      endsAt,
      status: AppointmentStatus.PENDING,
      notes: params.notes?.trim() || null,
    });
  }

  static fromPersistence(props: AppointmentProps): Appointment {
    return new Appointment(props);
  }

  /** ¿Se solapa con otro intervalo? Regla anti doble-reserva. */
  overlaps(otherStart: Date, otherEnd: Date): boolean {
    return this.props.startsAt < otherEnd && otherStart < this.props.endsAt;
  }

  private transitionTo(next: AppointmentStatus): void {
    const allowed = ALLOWED_TRANSITIONS[this.props.status];
    if (!allowed.includes(next)) {
      throw new BusinessRuleException(
        `No se puede pasar de ${this.props.status} a ${next}.`,
      );
    }
    this.props.status = next;
  }

  confirm(): void {
    this.transitionTo(AppointmentStatus.CONFIRMED);
  }

  complete(): void {
    this.transitionTo(AppointmentStatus.COMPLETED);
  }

  cancel(): void {
    this.transitionTo(AppointmentStatus.CANCELLED);
  }

  /** Una cita "ocupa" agenda solo si no está cancelada. */
  get blocksSchedule(): boolean {
    return this.props.status !== AppointmentStatus.CANCELLED;
  }

  get id(): string {
    return this.props.id;
  }
  get customerName(): string {
    return this.props.customerName;
  }
  get customerPhone(): string {
    return this.props.customerPhone;
  }
  get barberId(): string {
    return this.props.barberId;
  }
  get serviceId(): string {
    return this.props.serviceId;
  }
  get startsAt(): Date {
    return this.props.startsAt;
  }
  get endsAt(): Date {
    return this.props.endsAt;
  }
  get status(): AppointmentStatus {
    return this.props.status;
  }
  get notes(): string | null {
    return this.props.notes;
  }

  toPrimitives(): AppointmentProps {
    return { ...this.props };
  }
}

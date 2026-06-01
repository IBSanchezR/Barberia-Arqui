import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, MoreThan, Not, Repository } from 'typeorm';
import { Appointment } from '../../domain/appointment';
import { AppointmentRepository } from '../../domain/appointment.repository';
import { AppointmentStatus } from '../../domain/appointment-status';
import { AppointmentOrmEntity } from './appointment.orm-entity';

/** Adaptador TypeORM del puerto AppointmentRepository. */
@Injectable()
export class TypeOrmAppointmentRepository implements AppointmentRepository {
  constructor(
    @InjectRepository(AppointmentOrmEntity)
    private readonly repo: Repository<AppointmentOrmEntity>,
  ) {}

  async save(appointment: Appointment): Promise<void> {
    await this.repo.save(this.toOrm(appointment));
  }

  async findById(id: string): Promise<Appointment | null> {
    const row = await this.repo.findOne({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findAll(): Promise<Appointment[]> {
    const rows = await this.repo.find({ order: { startsAt: 'DESC' } });
    return rows.map((row) => this.toDomain(row));
  }

  async findOverlapping(
    barberId: string,
    from: Date,
    to: Date,
  ): Promise<Appointment[]> {
    // Dos intervalos se solapan si: startsAt < to AND endsAt > from.
    // Se excluyen las citas canceladas (no bloquean agenda).
    const rows = await this.repo.find({
      where: {
        barberId,
        status: Not(AppointmentStatus.CANCELLED),
        startsAt: LessThan(to),
        endsAt: MoreThan(from),
      },
    });
    return rows.map((row) => this.toDomain(row));
  }

  private toOrm(appointment: Appointment): AppointmentOrmEntity {
    const p = appointment.toPrimitives();
    const entity = new AppointmentOrmEntity();
    entity.id = p.id;
    entity.customerName = p.customerName;
    entity.customerPhone = p.customerPhone;
    entity.barberId = p.barberId;
    entity.serviceId = p.serviceId;
    entity.startsAt = p.startsAt;
    entity.endsAt = p.endsAt;
    entity.status = p.status;
    entity.notes = p.notes;
    return entity;
  }

  private toDomain(row: AppointmentOrmEntity): Appointment {
    return Appointment.fromPersistence({
      id: row.id,
      customerName: row.customerName,
      customerPhone: row.customerPhone,
      barberId: row.barberId,
      serviceId: row.serviceId,
      startsAt: row.startsAt,
      endsAt: row.endsAt,
      status: row.status,
      notes: row.notes,
    });
  }
}

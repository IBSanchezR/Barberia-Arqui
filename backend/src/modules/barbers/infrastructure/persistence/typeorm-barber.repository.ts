import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Barber } from '../../domain/barber';
import { BarberRepository } from '../../domain/barber.repository';
import { BarberOrmEntity } from './barber.orm-entity';

/**
 * Adaptador de salida: implementa el puerto BarberRepository con TypeORM.
 * Traduce entre el modelo de dominio y el modelo de tabla.
 */
@Injectable()
export class TypeOrmBarberRepository implements BarberRepository {
  constructor(
    @InjectRepository(BarberOrmEntity)
    private readonly repo: Repository<BarberOrmEntity>,
  ) {}

  async save(barber: Barber): Promise<void> {
    await this.repo.save(this.toOrm(barber));
  }

  async findById(id: string): Promise<Barber | null> {
    const row = await this.repo.findOne({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findAll(onlyActive = false): Promise<Barber[]> {
    const rows = await this.repo.find({
      where: onlyActive ? { active: true } : {},
      order: { name: 'ASC' },
    });
    return rows.map((row) => this.toDomain(row));
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete({ id });
  }

  private toOrm(barber: Barber): BarberOrmEntity {
    const p = barber.toPrimitives();
    const entity = new BarberOrmEntity();
    entity.id = p.id;
    entity.name = p.name;
    entity.specialty = p.specialty;
    entity.photoUrl = p.photoUrl;
    entity.active = p.active;
    return entity;
  }

  private toDomain(row: BarberOrmEntity): Barber {
    return Barber.fromPersistence({
      id: row.id,
      name: row.name,
      specialty: row.specialty,
      photoUrl: row.photoUrl,
      active: row.active,
    });
  }
}

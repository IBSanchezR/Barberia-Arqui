import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service } from '../../domain/service';
import { ServiceRepository } from '../../domain/service.repository';
import { ServiceOrmEntity } from './service.orm-entity';

/** Adaptador TypeORM del puerto ServiceRepository. */
@Injectable()
export class TypeOrmServiceRepository implements ServiceRepository {
  constructor(
    @InjectRepository(ServiceOrmEntity)
    private readonly repo: Repository<ServiceOrmEntity>,
  ) {}

  async save(service: Service): Promise<void> {
    await this.repo.save(this.toOrm(service));
  }

  async findById(id: string): Promise<Service | null> {
    const row = await this.repo.findOne({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findAll(onlyActive = false): Promise<Service[]> {
    const rows = await this.repo.find({
      where: onlyActive ? { active: true } : {},
      order: { name: 'ASC' },
    });
    return rows.map((row) => this.toDomain(row));
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete({ id });
  }

  private toOrm(service: Service): ServiceOrmEntity {
    const p = service.toPrimitives();
    const entity = new ServiceOrmEntity();
    entity.id = p.id;
    entity.name = p.name;
    entity.description = p.description;
    entity.priceCents = p.priceCents;
    entity.durationMin = p.durationMin;
    entity.active = p.active;
    return entity;
  }

  private toDomain(row: ServiceOrmEntity): Service {
    return Service.fromPersistence({
      id: row.id,
      name: row.name,
      description: row.description,
      priceCents: row.priceCents,
      durationMin: row.durationMin,
      active: row.active,
    });
  }
}

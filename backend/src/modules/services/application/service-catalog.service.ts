import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NotFoundDomainException } from '@shared/domain/domain.exception';
import { Service } from '../domain/service';
import { SERVICE_REPOSITORY, ServiceRepository } from '../domain/service.repository';

export interface CreateServiceCommand {
  name: string;
  description?: string;
  priceCents: number;
  durationMin: number;
}

export interface UpdateServiceCommand {
  name?: string;
  description?: string;
  priceCents?: number;
  durationMin?: number;
  active?: boolean;
}

/**
 * Servicio de aplicación del catálogo de servicios de la barbería.
 */
@Injectable()
export class ServiceCatalogService {
  constructor(
    @Inject(SERVICE_REPOSITORY) private readonly repository: ServiceRepository,
  ) {}

  async create(command: CreateServiceCommand): Promise<Service> {
    const service = Service.create({
      id: randomUUID(),
      name: command.name,
      description: command.description,
      priceCents: command.priceCents,
      durationMin: command.durationMin,
    });
    await this.repository.save(service);
    return service;
  }

  list(onlyActive = false): Promise<Service[]> {
    return this.repository.findAll(onlyActive);
  }

  async getById(id: string): Promise<Service> {
    const service = await this.repository.findById(id);
    if (!service) {
      throw new NotFoundDomainException(`No existe el servicio ${id}.`);
    }
    return service;
  }

  async update(id: string, command: UpdateServiceCommand): Promise<Service> {
    const service = await this.getById(id);
    service.update(command);
    await this.repository.save(service);
    return service;
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.repository.delete(id);
  }
}

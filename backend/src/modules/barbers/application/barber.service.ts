import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NotFoundDomainException } from '@shared/domain/domain.exception';
import { Barber } from '../domain/barber';
import { BARBER_REPOSITORY, BarberRepository } from '../domain/barber.repository';

export interface CreateBarberCommand {
  name: string;
  specialty: string;
  photoUrl?: string | null;
}

export interface UpdateBarberCommand {
  name?: string;
  specialty?: string;
  photoUrl?: string | null;
  active?: boolean;
}

/**
 * Servicio de aplicación: orquesta los casos de uso de Barberos.
 * Depende solo del puerto (BarberRepository), nunca de TypeORM.
 */
@Injectable()
export class BarberService {
  constructor(
    @Inject(BARBER_REPOSITORY) private readonly repository: BarberRepository,
  ) {}

  async create(command: CreateBarberCommand): Promise<Barber> {
    const barber = Barber.create({
      id: randomUUID(),
      name: command.name,
      specialty: command.specialty,
      photoUrl: command.photoUrl ?? null,
    });
    await this.repository.save(barber);
    return barber;
  }

  list(onlyActive = false): Promise<Barber[]> {
    return this.repository.findAll(onlyActive);
  }

  async getById(id: string): Promise<Barber> {
    const barber = await this.repository.findById(id);
    if (!barber) {
      throw new NotFoundDomainException(`No existe el barbero ${id}.`);
    }
    return barber;
  }

  async update(id: string, command: UpdateBarberCommand): Promise<Barber> {
    const barber = await this.getById(id);
    barber.update({
      name: command.name,
      specialty: command.specialty,
      photoUrl: command.photoUrl,
    });
    if (command.active === true) barber.activate();
    if (command.active === false) barber.deactivate();
    await this.repository.save(barber);
    return barber;
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.repository.delete(id);
  }
}

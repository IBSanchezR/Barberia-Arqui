import { Service } from './service';

export const SERVICE_REPOSITORY = Symbol('SERVICE_REPOSITORY');

/** Puerto de salida del catálogo de servicios. */
export interface ServiceRepository {
  save(service: Service): Promise<void>;
  findById(id: string): Promise<Service | null>;
  findAll(onlyActive?: boolean): Promise<Service[]>;
  delete(id: string): Promise<void>;
}

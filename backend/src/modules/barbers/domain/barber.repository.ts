import { Barber } from './barber';

/** Token de inyección para el puerto del repositorio de barberos. */
export const BARBER_REPOSITORY = Symbol('BARBER_REPOSITORY');

/**
 * Puerto de salida (driven port): el dominio define el contrato de persistencia
 * y la infraestructura provee la implementación (TypeORM, memoria, etc.).
 */
export interface BarberRepository {
  save(barber: Barber): Promise<void>;
  findById(id: string): Promise<Barber | null>;
  findAll(onlyActive?: boolean): Promise<Barber[]>;
  delete(id: string): Promise<void>;
}

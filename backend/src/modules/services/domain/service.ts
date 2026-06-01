import { InvalidInputDomainException } from '@shared/domain/domain.exception';

export interface ServiceProps {
  id: string;
  name: string;
  description: string;
  priceCents: number; // el dinero se guarda en centavos para evitar errores de redondeo
  durationMin: number;
  active: boolean;
}

/**
 * Entidad de dominio Servicio (corte, barba, tinte...).
 * El precio se modela en centavos (entero) por seguridad monetaria.
 */
export class Service {
  private constructor(private props: ServiceProps) {}

  static create(props: {
    id: string;
    name: string;
    description?: string;
    priceCents: number;
    durationMin: number;
    active?: boolean;
  }): Service {
    const name = props.name?.trim();
    if (!name) {
      throw new InvalidInputDomainException('El nombre del servicio es obligatorio.');
    }
    if (!Number.isInteger(props.priceCents) || props.priceCents < 0) {
      throw new InvalidInputDomainException('El precio debe ser un entero >= 0 (en centavos).');
    }
    if (!Number.isInteger(props.durationMin) || props.durationMin <= 0) {
      throw new InvalidInputDomainException('La duración debe ser un entero positivo en minutos.');
    }
    return new Service({
      id: props.id,
      name,
      description: props.description?.trim() ?? '',
      priceCents: props.priceCents,
      durationMin: props.durationMin,
      active: props.active ?? true,
    });
  }

  static fromPersistence(props: ServiceProps): Service {
    return new Service(props);
  }

  update(changes: {
    name?: string;
    description?: string;
    priceCents?: number;
    durationMin?: number;
    active?: boolean;
  }): void {
    if (changes.name !== undefined) {
      const name = changes.name.trim();
      if (!name) throw new InvalidInputDomainException('El nombre no puede estar vacío.');
      this.props.name = name;
    }
    if (changes.description !== undefined) {
      this.props.description = changes.description.trim();
    }
    if (changes.priceCents !== undefined) {
      if (!Number.isInteger(changes.priceCents) || changes.priceCents < 0) {
        throw new InvalidInputDomainException('El precio debe ser un entero >= 0 (en centavos).');
      }
      this.props.priceCents = changes.priceCents;
    }
    if (changes.durationMin !== undefined) {
      if (!Number.isInteger(changes.durationMin) || changes.durationMin <= 0) {
        throw new InvalidInputDomainException('La duración debe ser un entero positivo en minutos.');
      }
      this.props.durationMin = changes.durationMin;
    }
    if (changes.active !== undefined) {
      this.props.active = changes.active;
    }
  }

  get id(): string {
    return this.props.id;
  }
  get name(): string {
    return this.props.name;
  }
  get description(): string {
    return this.props.description;
  }
  get priceCents(): number {
    return this.props.priceCents;
  }
  get durationMin(): number {
    return this.props.durationMin;
  }
  get active(): boolean {
    return this.props.active;
  }

  toPrimitives(): ServiceProps {
    return { ...this.props };
  }
}

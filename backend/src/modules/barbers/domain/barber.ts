import { InvalidInputDomainException } from '@shared/domain/domain.exception';

export interface BarberProps {
  id: string;
  name: string;
  specialty: string;
  photoUrl: string | null;
  active: boolean;
}

/**
 * Entidad de dominio Barbero. Encapsula sus invariantes y no depende
 * de NestJS, TypeORM ni HTTP (núcleo de la arquitectura hexagonal).
 */
export class Barber {
  private constructor(private props: BarberProps) {}

  static create(props: {
    id: string;
    name: string;
    specialty: string;
    photoUrl?: string | null;
    active?: boolean;
  }): Barber {
    const name = props.name?.trim();
    if (!name) {
      throw new InvalidInputDomainException('El nombre del barbero es obligatorio.');
    }
    const specialty = props.specialty?.trim();
    if (!specialty) {
      throw new InvalidInputDomainException('La especialidad es obligatoria.');
    }
    return new Barber({
      id: props.id,
      name,
      specialty,
      photoUrl: props.photoUrl?.trim() || null,
      active: props.active ?? true,
    });
  }

  /** Rehidrata la entidad desde persistencia sin re-validar (ya fue válida). */
  static fromPersistence(props: BarberProps): Barber {
    return new Barber(props);
  }

  deactivate(): void {
    this.props.active = false;
  }

  activate(): void {
    this.props.active = true;
  }

  update(changes: { name?: string; specialty?: string; photoUrl?: string | null }): void {
    if (changes.name !== undefined) {
      const name = changes.name.trim();
      if (!name) throw new InvalidInputDomainException('El nombre no puede estar vacío.');
      this.props.name = name;
    }
    if (changes.specialty !== undefined) {
      const specialty = changes.specialty.trim();
      if (!specialty) throw new InvalidInputDomainException('La especialidad no puede estar vacía.');
      this.props.specialty = specialty;
    }
    if (changes.photoUrl !== undefined) {
      this.props.photoUrl = changes.photoUrl?.trim() || null;
    }
  }

  get id(): string {
    return this.props.id;
  }
  get name(): string {
    return this.props.name;
  }
  get specialty(): string {
    return this.props.specialty;
  }
  get photoUrl(): string | null {
    return this.props.photoUrl;
  }
  get active(): boolean {
    return this.props.active;
  }

  toPrimitives(): BarberProps {
    return { ...this.props };
  }
}

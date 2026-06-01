import { Column, Entity, PrimaryColumn } from 'typeorm';

/** Modelo de persistencia (tabla) — separado de la entidad de dominio. */
@Entity({ name: 'barbers' })
export class BarberOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'varchar', length: 120 })
  specialty!: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  photoUrl!: string | null;

  @Column({ type: 'boolean', default: true })
  active!: boolean;
}

import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'services' })
export class ServiceOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'varchar', length: 500, default: '' })
  description!: string;

  @Column({ type: 'int' })
  priceCents!: number;

  @Column({ type: 'int' })
  durationMin!: number;

  @Column({ type: 'boolean', default: true })
  active!: boolean;
}

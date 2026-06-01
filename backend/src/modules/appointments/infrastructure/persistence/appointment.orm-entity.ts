import { Column, Entity, Index, PrimaryColumn } from 'typeorm';
import { AppointmentStatus } from '../../domain/appointment-status';

@Entity({ name: 'appointments' })
// Índice para acelerar la búsqueda de solapamientos por barbero y franja horaria.
@Index(['barberId', 'startsAt'])
export class AppointmentOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 120 })
  customerName!: string;

  @Column({ type: 'varchar', length: 40 })
  customerPhone!: string;

  @Column({ type: 'uuid' })
  barberId!: string;

  @Column({ type: 'uuid' })
  serviceId!: string;

  @Column({ type: 'timestamptz' })
  startsAt!: Date;

  @Column({ type: 'timestamptz' })
  endsAt!: Date;

  @Column({ type: 'varchar', length: 20 })
  status!: AppointmentStatus;

  @Column({ type: 'varchar', length: 500, nullable: true })
  notes!: string | null;
}

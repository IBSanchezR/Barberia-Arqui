import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BarbersModule } from '@modules/barbers/barbers.module';
import { ServicesModule } from '@modules/services/services.module';
import { AppointmentService } from './application/appointment.service';
import { APPOINTMENT_REPOSITORY } from './domain/appointment.repository';
import { AppointmentController } from './infrastructure/http/appointment.controller';
import { AppointmentOrmEntity } from './infrastructure/persistence/appointment.orm-entity';
import { TypeOrmAppointmentRepository } from './infrastructure/persistence/typeorm-appointment.repository';

/**
 * Módulo de Citas. Importa Barberos y Servicios para reutilizar sus puertos
 * (BARBER_REPOSITORY / SERVICE_REPOSITORY) al aplicar las reglas de agenda.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([AppointmentOrmEntity]),
    BarbersModule,
    ServicesModule,
  ],
  controllers: [AppointmentController],
  providers: [
    AppointmentService,
    { provide: APPOINTMENT_REPOSITORY, useClass: TypeOrmAppointmentRepository },
  ],
})
export class AppointmentsModule {}

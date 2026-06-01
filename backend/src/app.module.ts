import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { buildTypeOrmOptions } from './config/database.config';
import { AppointmentsModule } from './modules/appointments/appointments.module';
import { BarbersModule } from './modules/barbers/barbers.module';
import { ServicesModule } from './modules/services/services.module';

/**
 * Módulo raíz. Compone la configuración, la conexión a PostgreSQL y los
 * tres módulos de dominio del monolito modular.
 */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: buildTypeOrmOptions,
    }),
    BarbersModule,
    ServicesModule,
    AppointmentsModule,
  ],
})
export class AppModule {}

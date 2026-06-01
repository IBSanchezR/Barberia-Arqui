import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BarberService } from './application/barber.service';
import { BARBER_REPOSITORY } from './domain/barber.repository';
import { BarberController } from './infrastructure/http/barber.controller';
import { BarberOrmEntity } from './infrastructure/persistence/barber.orm-entity';
import { TypeOrmBarberRepository } from './infrastructure/persistence/typeorm-barber.repository';

/**
 * Módulo de Barberos. Conecta el puerto del dominio (BARBER_REPOSITORY)
 * con su adaptador concreto de TypeORM y exporta el puerto para que
 * otros módulos (Citas) puedan consultarlo.
 */
@Module({
  imports: [TypeOrmModule.forFeature([BarberOrmEntity])],
  controllers: [BarberController],
  providers: [
    BarberService,
    { provide: BARBER_REPOSITORY, useClass: TypeOrmBarberRepository },
  ],
  exports: [BARBER_REPOSITORY],
})
export class BarbersModule {}

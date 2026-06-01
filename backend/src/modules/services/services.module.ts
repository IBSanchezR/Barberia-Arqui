import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServiceCatalogService } from './application/service-catalog.service';
import { SERVICE_REPOSITORY } from './domain/service.repository';
import { ServiceController } from './infrastructure/http/service.controller';
import { ServiceOrmEntity } from './infrastructure/persistence/service.orm-entity';
import { TypeOrmServiceRepository } from './infrastructure/persistence/typeorm-service.repository';

@Module({
  imports: [TypeOrmModule.forFeature([ServiceOrmEntity])],
  controllers: [ServiceController],
  providers: [
    ServiceCatalogService,
    { provide: SERVICE_REPOSITORY, useClass: TypeOrmServiceRepository },
  ],
  exports: [SERVICE_REPOSITORY],
})
export class ServicesModule {}

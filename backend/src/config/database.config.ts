import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

/**
 * Adaptador de configuración de la base de datos.
 * Centraliza cómo la infraestructura habla con PostgreSQL.
 */
export const buildTypeOrmOptions = (
  config: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: config.get<string>('DB_HOST', 'localhost'),
  port: config.get<number>('DB_PORT', 5432),
  username: config.get<string>('DB_USER', 'barberia'),
  password: config.get<string>('DB_PASSWORD', 'barberia'),
  database: config.get<string>('DB_NAME', 'barberia'),
  // Carga automática de las entidades ORM registradas por cada módulo.
  autoLoadEntities: true,
  // En desarrollo crea/actualiza el esquema. En producción usar migraciones.
  synchronize: config.get<string>('DB_SYNCHRONIZE', 'false') === 'true',
});

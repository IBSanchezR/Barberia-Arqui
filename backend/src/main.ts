import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { DomainExceptionFilter } from './shared/infrastructure/http/domain-exception.filter';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.setGlobalPrefix('api');

  // CORS para que el frontend Next.js pueda consumir la API.
  app.enableCors({
    origin: config.get<string>('CORS_ORIGIN', 'http://localhost:3000'),
  });

  // Validación automática de DTOs en el borde de la aplicación.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Traduce errores de dominio a respuestas HTTP coherentes.
  app.useGlobalFilters(new DomainExceptionFilter());

  // Documentación viva de la API (Swagger UI en /api/docs).
  const swaggerConfig = new DocumentBuilder()
    .setTitle('API Barbería')
    .setDescription('API de gestión de barbería — Arquitectura Hexagonal')
    .setVersion('1.0')
    .build();
  SwaggerModule.setup(
    'api/docs',
    app,
    SwaggerModule.createDocument(app, swaggerConfig),
  );

  const port = config.get<number>('PORT', 3001);
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`🪒 API Barbería escuchando en http://localhost:${port}/api`);
}

void bootstrap();

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { BarberService } from './modules/barbers/application/barber.service';
import { ServiceCatalogService } from './modules/services/application/service-catalog.service';

/**
 * Script de carga inicial de datos de ejemplo (barberos y servicios).
 * Ejecutar con: npm run seed
 */
async function seed(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule);
  const barberService = app.get(BarberService);
  const catalog = app.get(ServiceCatalogService);

  const existingBarbers = await barberService.list();
  if (existingBarbers.length > 0) {
    // eslint-disable-next-line no-console
    console.log('La base de datos ya tiene datos. Seed omitido.');
    await app.close();
    return;
  }

  const barbers = [
    { name: 'Carlos Ramírez', specialty: 'Fades y diseños', photoUrl: 'https://i.pravatar.cc/300?img=12' },
    { name: 'Andrés Gómez', specialty: 'Barba y afeitado clásico', photoUrl: 'https://i.pravatar.cc/300?img=33' },
    { name: 'Mateo Herrera', specialty: 'Cortes modernos', photoUrl: 'https://i.pravatar.cc/300?img=68' },
  ];
  for (const b of barbers) {
    await barberService.create(b);
  }

  const services = [
    { name: 'Corte clásico', description: 'Corte de cabello a tijera y máquina.', priceCents: 1800, durationMin: 30 },
    { name: 'Corte + Barba', description: 'Corte completo y arreglo de barba con toalla caliente.', priceCents: 2800, durationMin: 45 },
    { name: 'Afeitado a navaja', description: 'Afeitado tradicional con navaja y espuma caliente.', priceCents: 1500, durationMin: 25 },
    { name: 'Tinte', description: 'Coloración profesional para cabello o barba.', priceCents: 3500, durationMin: 60 },
    { name: 'Corte infantil', description: 'Corte de cabello para niños.', priceCents: 1200, durationMin: 20 },
  ];
  for (const s of services) {
    await catalog.create(s);
  }

  // eslint-disable-next-line no-console
  console.log(`✅ Seed completado: ${barbers.length} barberos y ${services.length} servicios.`);
  await app.close();
}

void seed();

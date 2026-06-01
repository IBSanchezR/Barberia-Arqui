import Link from 'next/link';
import { api } from '@/lib/api';
import type { Barber, Service } from '@/lib/types';

// Se renderiza en cada request para mostrar siempre el catálogo actual.
export const dynamic = 'force-dynamic';

async function getData(): Promise<{ services: Service[]; barbers: Barber[] }> {
  try {
    const [services, barbers] = await Promise.all([
      api.listServices(true),
      api.listBarbers(true),
    ]);
    return { services, barbers };
  } catch {
    // Si la API no está disponible, la landing igual se muestra.
    return { services: [], barbers: [] };
  }
}

export default async function HomePage() {
  const { services, barbers } = await getData();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <p className="mb-3 inline-block rounded-full border border-gold-600/40 bg-gold-500/10 px-4 py-1 text-sm font-medium text-gold-400">
              Estilo · Tradición · Precisión
            </p>
            <h1 className="font-display text-5xl font-bold leading-tight text-zinc-50 md:text-6xl">
              Tu mejor versión empieza en la{' '}
              <span className="text-gold-400">silla</span>.
            </h1>
            <p className="mt-5 max-w-md text-lg text-zinc-400">
              Reserva tu corte en segundos, elige a tu barbero favorito y olvídate
              de las filas. Sencillo, rápido y siempre disponible.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/book" className="btn-gold">
                Reservar ahora
              </Link>
              <Link href="/services" className="btn-ghost">
                Ver servicios
              </Link>
            </div>
          </div>

          <div className="relative hidden md:block">
            <div className="aspect-square rounded-3xl border border-zinc-800 bg-gradient-to-br from-ink-800 to-ink-900 shadow-soft">
              <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                <span className="text-8xl">💈</span>
                <p className="font-display text-2xl text-gold-400">
                  Barbería Clásica
                </p>
                <p className="text-sm text-zinc-500">Desde 2026</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Servicios destacados */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold text-zinc-100">
              Servicios
            </h2>
            <p className="text-zinc-500">Lo que ofrecemos en la barbería.</p>
          </div>
          <Link href="/services" className="text-sm text-gold-400 hover:underline">
            Ver todos →
          </Link>
        </div>

        {services.length === 0 ? (
          <p className="card text-zinc-500">
            No hay servicios cargados. Ejecuta el seed del backend
            (<code className="text-gold-400">npm run seed</code>).
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, 6).map((s) => (
              <div key={s.id} className="card transition hover:border-gold-600/50">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold text-zinc-100">{s.name}</h3>
                  <span className="whitespace-nowrap font-display text-xl font-bold text-gold-400">
                    {s.price}
                  </span>
                </div>
                <p className="mt-2 text-sm text-zinc-400">{s.description}</p>
                <p className="mt-4 text-xs text-zinc-500">⏱ {s.durationMin} min</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Barberos */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="mb-8 font-display text-3xl font-bold text-zinc-100">
          Nuestro equipo
        </h2>
        {barbers.length === 0 ? (
          <p className="card text-zinc-500">Aún no hay barberos cargados.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {barbers.map((b) => (
              <div key={b.id} className="card flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={b.photoUrl ?? 'https://i.pravatar.cc/300'}
                  alt={b.name}
                  className="h-16 w-16 rounded-full border-2 border-gold-600/40 object-cover"
                />
                <div>
                  <p className="font-semibold text-zinc-100">{b.name}</p>
                  <p className="text-sm text-gold-400">{b.specialty}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CTA final */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="card flex flex-col items-center gap-5 bg-gradient-to-r from-ink-800 to-ink-900 py-12 text-center">
          <h2 className="font-display text-3xl font-bold text-zinc-100">
            ¿Listo para tu próximo corte?
          </h2>
          <p className="max-w-md text-zinc-400">
            Reserva en línea en menos de un minuto. Sin llamadas, sin esperas.
          </p>
          <Link href="/book" className="btn-gold">
            Reservar mi cita
          </Link>
        </div>
      </section>
    </>
  );
}

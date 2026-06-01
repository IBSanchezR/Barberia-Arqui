import Link from 'next/link';
import { api } from '@/lib/api';
import type { Service } from '@/lib/types';

export const dynamic = 'force-dynamic';

async function getServices(): Promise<Service[]> {
  try {
    return await api.listServices(true);
  } catch {
    return [];
  }
}

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <h1 className="font-display text-4xl font-bold text-zinc-100">Servicios</h1>
      <p className="mt-2 text-zinc-500">
        Elige el servicio que necesitas. Cada uno tiene su precio y duración.
      </p>

      {services.length === 0 ? (
        <p className="card mt-8 text-zinc-500">
          No hay servicios disponibles en este momento.
        </p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <div
              key={s.id}
              className="card flex flex-col transition hover:border-gold-600/50"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-semibold text-zinc-100">{s.name}</h2>
                <span className="whitespace-nowrap font-display text-xl font-bold text-gold-400">
                  {s.price}
                </span>
              </div>
              <p className="mt-2 flex-1 text-sm text-zinc-400">{s.description}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-zinc-500">⏱ {s.durationMin} min</span>
                <Link
                  href={`/book?serviceId=${s.id}`}
                  className="text-sm font-medium text-gold-400 hover:underline"
                >
                  Reservar →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

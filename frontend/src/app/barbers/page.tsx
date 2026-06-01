import Link from 'next/link';
import { api } from '@/lib/api';
import type { Barber } from '@/lib/types';

export const dynamic = 'force-dynamic';

async function getBarbers(): Promise<Barber[]> {
  try {
    return await api.listBarbers(true);
  } catch {
    return [];
  }
}

export default async function BarbersPage() {
  const barbers = await getBarbers();

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <h1 className="font-display text-4xl font-bold text-zinc-100">
        Nuestro equipo
      </h1>
      <p className="mt-2 text-zinc-500">
        Profesionales listos para dejarte impecable.
      </p>

      {barbers.length === 0 ? (
        <p className="card mt-8 text-zinc-500">No hay barberos disponibles.</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {barbers.map((b) => (
            <div key={b.id} className="card text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={b.photoUrl ?? 'https://i.pravatar.cc/300'}
                alt={b.name}
                className="mx-auto h-28 w-28 rounded-full border-2 border-gold-600/40 object-cover"
              />
              <h2 className="mt-4 text-xl font-semibold text-zinc-100">
                {b.name}
              </h2>
              <p className="text-sm text-gold-400">{b.specialty}</p>
              <Link
                href={`/book?barberId=${b.id}`}
                className="btn-ghost mt-5 !px-5 !py-2 text-sm"
              >
                Reservar con {b.name.split(' ')[0]}
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import type { Appointment, Barber, Service } from '@/lib/types';
import { formatDateTime, STATUS_LABELS, STATUS_STYLES } from '@/lib/format';

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [barbers, setBarbers] = useState<Record<string, Barber>>({});
  const [services, setServices] = useState<Record<string, Service>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [appts, bs, ss] = await Promise.all([
        api.listAppointments(),
        api.listBarbers(false),
        api.listServices(false),
      ]);
      setAppointments(appts);
      setBarbers(Object.fromEntries(bs.map((b) => [b.id, b])));
      setServices(Object.fromEntries(ss.map((s) => [s.id, s])));
    } catch {
      setError('No se pudieron cargar las citas. ¿El backend está activo?');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function cancel(id: string) {
    try {
      await api.cancelAppointment(id);
      await load();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Error al cancelar.');
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold text-zinc-100">
            Citas
          </h1>
          <p className="mt-2 text-zinc-500">Agenda de la barbería.</p>
        </div>
        <Link href="/book" className="btn-gold !px-5 !py-2 text-sm">
          + Nueva cita
        </Link>
      </div>

      {loading && <p className="text-zinc-500">Cargando…</p>}
      {error && (
        <p className="card border-red-500/40 text-red-300">{error}</p>
      )}

      {!loading && !error && appointments.length === 0 && (
        <div className="card text-center text-zinc-500">
          <span className="text-4xl">📭</span>
          <p className="mt-3">Todavía no hay citas. ¡Reserva la primera!</p>
        </div>
      )}

      <div className="space-y-4">
        {appointments.map((a) => (
          <div
            key={a.id}
            className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-semibold text-zinc-100">
                  {a.customerName}
                </h3>
                <span
                  className={`rounded-full border px-3 py-0.5 text-xs font-medium ${STATUS_STYLES[a.status]}`}
                >
                  {STATUS_LABELS[a.status]}
                </span>
              </div>
              <p className="mt-1 text-sm text-zinc-400">
                {services[a.serviceId]?.name ?? 'Servicio'} con{' '}
                {barbers[a.barberId]?.name ?? 'barbero'}
              </p>
              <p className="mt-1 text-sm text-gold-400">
                🗓 {formatDateTime(a.startsAt)}
              </p>
            </div>

            {(a.status === 'PENDING' || a.status === 'CONFIRMED') && (
              <button
                onClick={() => cancel(a.id)}
                className="btn-ghost !px-4 !py-2 text-sm hover:!border-red-500 hover:!text-red-400"
              >
                Cancelar
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

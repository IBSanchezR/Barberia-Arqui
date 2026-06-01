'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import type { Barber, Service } from '@/lib/types';

interface FormState {
  customerName: string;
  customerPhone: string;
  barberId: string;
  serviceId: string;
  date: string;
  time: string;
  notes: string;
}

const EMPTY: FormState = {
  customerName: '',
  customerPhone: '',
  barberId: '',
  serviceId: '',
  date: '',
  time: '',
  notes: '',
};

export function BookingForm() {
  const params = useSearchParams();
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Carga catálogos y preselecciona desde la URL (?serviceId / ?barberId).
  useEffect(() => {
    Promise.all([api.listBarbers(true), api.listServices(true)])
      .then(([b, s]) => {
        setBarbers(b);
        setServices(s);
        setForm((f) => ({
          ...f,
          barberId: params.get('barberId') ?? f.barberId,
          serviceId: params.get('serviceId') ?? f.serviceId,
        }));
      })
      .catch(() => setError('No se pudo cargar la información. ¿El backend está activo?'));
  }, [params]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === form.serviceId),
    [services, form.serviceId],
  );

  const update = (key: keyof FormState, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  // Genera horarios disponibles basados en las citas existentes del barbero y la duración del servicio.
  useEffect(() => {
    async function computeSlots() {
      setAvailableSlots([]);
      if (!form.barberId || !form.date) return;
      if (!selectedService) return;

      setLoadingSlots(true);
      try {
        const all = await api.listAppointments();
        // Filtra citas del barbero en la fecha seleccionada
        const busy = all
          .filter((a) => a.barberId === form.barberId)
          .map((a) => ({
            start: new Date(a.startsAt),
            end: new Date(a.endsAt),
          }))
          .filter((i) => {
            const d = i.start;
            const ymd = d.toISOString().slice(0, 10);
            return ymd === form.date;
          });

        // Horario de atención (puedes ajustar si hace falta)
        const DAY_START = 9; // 09:00
        const DAY_END = 18; // 18:00
        const STEP_MIN = 15; // paso en minutos
        const duration = selectedService.durationMin;

        const slots: string[] = [];
        for (let h = DAY_START; h < DAY_END; h++) {
          for (let m = 0; m < 60; m += STEP_MIN) {
            const hh = String(h).padStart(2, '0');
            const mm = String(m).padStart(2, '0');
            const candidate = new Date(`${form.date}T${hh}:${mm}`);
            const candidateEnd = new Date(candidate.getTime() + duration * 60000);

            // Solo futuros
            if (candidate.getTime() <= Date.now()) continue;

            // No solapar con citas busy
            const overlaps = busy.some((b) => !(candidateEnd <= b.start || candidate >= b.end));
            if (!overlaps) {
              slots.push(`${hh}:${mm}`);
            }
          }
        }

        setAvailableSlots(slots);
      } catch (e) {
        // ignora fallos temporales de carga de citas
      } finally {
        setLoadingSlots(false);
      }
    }

    computeSlots();
  }, [form.barberId, form.date, selectedService]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    if (!form.time) {
      setError('Selecciona una hora disponible antes de confirmar.');
      setLoading(false);
      return;
    }
    try {
      // Combina fecha + hora locales en un ISO 8601.
      const startsAt = new Date(`${form.date}T${form.time}`).toISOString();
      await api.scheduleAppointment({
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        barberId: form.barberId,
        serviceId: form.serviceId,
        startsAt,
        notes: form.notes || undefined,
      });
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Ocurrió un error inesperado.',
      );
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="card mx-auto max-w-lg text-center">
        <span className="text-5xl">✅</span>
        <h2 className="mt-4 font-display text-2xl font-bold text-zinc-100">
          ¡Cita reservada!
        </h2>
        <p className="mt-2 text-zinc-400">
          Tu cita quedó como <strong className="text-amber-400">pendiente</strong>.
          Te esperamos.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/appointments" className="btn-gold">
            Ver mis citas
          </Link>
          <button
            className="btn-ghost"
            onClick={() => {
              setForm(EMPTY);
              setSuccess(false);
            }}
          >
            Reservar otra
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card mx-auto max-w-2xl space-y-5">
      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label">Tu nombre</label>
          <input
            className="input"
            required
            value={form.customerName}
            onChange={(e) => update('customerName', e.target.value)}
            placeholder="Juan Pérez"
          />
        </div>
        <div>
          <label className="label">Teléfono</label>
          <input
            className="input"
            required
            value={form.customerPhone}
            onChange={(e) => update('customerPhone', e.target.value)}
            placeholder="+57 300 123 4567"
          />
        </div>
      </div>

      <div>
        <label className="label">Servicio</label>
        <select
          className="input"
          required
          value={form.serviceId}
          onChange={(e) => update('serviceId', e.target.value)}
        >
          <option value="">Selecciona un servicio…</option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} — {s.price} ({s.durationMin} min)
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label">Barbero</label>
        <select
          className="input"
          required
          value={form.barberId}
          onChange={(e) => update('barberId', e.target.value)}
        >
          <option value="">Selecciona un barbero…</option>
          {barbers.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name} — {b.specialty}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label">Fecha</label>
          <input
            type="date"
            className="input"
            required
            value={form.date}
            onChange={(e) => update('date', e.target.value)}
          />
        </div>
        <div>
          <label className="label">Hora</label>
          {!selectedService ? (
            <p className="text-sm text-zinc-500">Selecciona un servicio para ver horarios disponibles.</p>
          ) : loadingSlots ? (
            <p className="text-sm text-zinc-500">Buscando horarios disponibles…</p>
          ) : availableSlots.length === 0 ? (
            <p className="text-sm text-zinc-500">No hay horarios disponibles para esa fecha.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {availableSlots.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`btn-ghost ${form.time === s ? 'ring-2 ring-amber-400' : ''}`}
                  onClick={() => update('time', s)}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div>
        <label className="label">Notas (opcional)</label>
        <textarea
          className="input"
          rows={3}
          value={form.notes}
          onChange={(e) => update('notes', e.target.value)}
          placeholder="Algo que el barbero deba saber…"
        />
      </div>

      {selectedService && (
        <p className="text-sm text-zinc-500">
          Duración estimada:{' '}
          <span className="text-gold-400">{selectedService.durationMin} min</span>{' '}
          · Total: <span className="text-gold-400">{selectedService.price}</span>
        </p>
      )}

      <button type="submit" className="btn-gold w-full" disabled={loading}>
        {loading ? 'Reservando…' : 'Confirmar reserva'}
      </button>
    </form>
  );
}

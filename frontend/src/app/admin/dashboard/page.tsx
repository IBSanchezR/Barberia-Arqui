'use client';

import type { FormEvent } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { formatDateTime, STATUS_LABELS, STATUS_STYLES } from '@/lib/format';
import { isAdminLoggedIn, logoutAdmin } from '@/lib/adminAuth';
import type { Appointment, Barber, CreateBarberInput, CreateServiceInput, Service } from '@/lib/types';

const EMPTY_BARBER_FORM = {
  name: '',
  specialty: '',
  photoUrl: '',
};

const EMPTY_SERVICE_FORM = {
  name: '',
  description: '',
  priceCents: '',
  durationMin: '',
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [barberForm, setBarberForm] = useState(EMPTY_BARBER_FORM);
  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE_FORM);

  useEffect(() => {
    if (!isAdminLoggedIn()) {
      router.replace('/admin/login');
      return;
    }
    void loadAll();
  }, [router]);

  const barberMap = useMemo(
    () =>
      barbers.reduce<Record<string, Barber>>((map, barber) => {
        map[barber.id] = barber;
        return map;
      }, {}),
    [barbers],
  );

  const serviceMap = useMemo(
    () =>
      services.reduce<Record<string, Service>>((map, service) => {
        map[service.id] = service;
        return map;
      }, {}),
    [services],
  );

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [appts, bs, ss] = await Promise.all([
        api.listAppointments(),
        api.listBarbers(false),
        api.listServices(false),
      ]);
      setAppointments(appts);
      setBarbers(bs);
      setServices(ss);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'No fue posible cargar los datos. Verifica el backend.',
      );
    } finally {
      setLoading(false);
    }
  }

  const handleBarberChange = (key: keyof typeof barberForm, value: string) =>
    setBarberForm((current) => ({ ...current, [key]: value }));

  const handleServiceChange = (key: keyof typeof serviceForm, value: string) =>
    setServiceForm((current) => ({ ...current, [key]: value }));

  const showError = (message: string) => {
    setError(message);
    setMessage(null);
  };

  const showMessage = (message: string) => {
    setMessage(message);
    setError(null);
  };

  async function createBarber(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload: CreateBarberInput = {
        name: barberForm.name.trim(),
        specialty: barberForm.specialty.trim(),
        photoUrl: barberForm.photoUrl.trim() || undefined,
      };
      await api.createBarber(payload);
      setBarberForm(EMPTY_BARBER_FORM);
      showMessage('Barbero creado con éxito.');
      await loadAll();
    } catch (err) {
      showError(err instanceof ApiError ? err.message : 'Error al crear barbero.');
    } finally {
      setSaving(false);
    }
  }

  async function createService(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload: CreateServiceInput = {
        name: serviceForm.name.trim(),
        description: serviceForm.description.trim() || undefined,
        priceCents: Number(serviceForm.priceCents),
        durationMin: Number(serviceForm.durationMin),
      };
      await api.createService(payload);
      setServiceForm(EMPTY_SERVICE_FORM);
      showMessage('Servicio creado con éxito.');
      await loadAll();
    } catch (err) {
      showError(err instanceof ApiError ? err.message : 'Error al crear servicio.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteBarber(id: string) {
    if (!window.confirm('¿Eliminar este barbero?')) return;
    setSaving(true);
    try {
      await api.deleteBarber(id);
      showMessage('Barbero eliminado.');
      await loadAll();
    } catch (err) {
      showError(err instanceof ApiError ? err.message : 'Error al eliminar barbero.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteService(id: string) {
    if (!window.confirm('¿Eliminar este servicio?')) return;
    setSaving(true);
    try {
      await api.deleteService(id);
      showMessage('Servicio eliminado.');
      await loadAll();
    } catch (err) {
      showError(err instanceof ApiError ? err.message : 'Error al eliminar servicio.');
    } finally {
      setSaving(false);
    }
  }

  async function changeAppointmentStatus(id: string, action: 'confirm' | 'complete' | 'cancel') {
    setSaving(true);
    try {
      if (action === 'confirm') await api.confirmAppointment(id);
      if (action === 'complete') await api.completeAppointment(id);
      if (action === 'cancel') await api.cancelAppointment(id);
      showMessage('Estado de la cita actualizado.');
      await loadAll();
    } catch (err) {
      showError(
        err instanceof ApiError
          ? err.message
          : 'Error al actualizar el estado de la cita.',
      );
    } finally {
      setSaving(false);
    }
  }

  const logout = () => {
    logoutAdmin();
    router.replace('/admin/login');
  };

  return (
    <div className="min-h-screen bg-ink-950 text-zinc-100">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10 flex flex-col gap-5 rounded-[2rem] border border-zinc-800 bg-ink-900/95 p-8 shadow-soft backdrop-blur sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-gold-300">Panel administrativo</p>
            <h1 className="mt-3 text-4xl font-bold text-zinc-50">Dashboard de Barbería Clásica</h1>
            <p className="mt-2 max-w-2xl text-zinc-400">
              Administra las citas, el equipo de barberos y los servicios disponibles desde una sola vista.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 sm:items-end">
            <button className="btn-ghost rounded-full px-5 py-3 text-sm" onClick={logout}>
              Cerrar sesión
            </button>
            <p className="text-sm text-zinc-500">Usuario: admin</p>
          </div>
        </div>

        {(message || error) && (
          <div className="mb-8 space-y-3">
            {message && (
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
                {message}
              </div>
            )}
            {error && (
              <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                {error}
              </div>
            )}
          </div>
        )}

        <section className="card mb-8">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-zinc-100">Citas</h2>
              <p className="mt-1 text-sm text-zinc-500">
                Revisa el historial completo de citas y actualiza su estado.
              </p>
            </div>
            <span className="rounded-full border border-zinc-700 px-4 py-2 text-sm text-zinc-300">
              Total: {appointments.length}
            </span>
          </div>

          {loading ? (
            <p className="text-zinc-500">Cargando citas…</p>
          ) : appointments.length === 0 ? (
            <p className="text-zinc-500">No hay citas registradas.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-y-3 text-left">
                <thead>
                  <tr className="text-sm text-zinc-400">
                    <th className="py-3 pr-6">Cliente</th>
                    <th className="py-3 pr-6">Barbero</th>
                    <th className="py-3 pr-6">Servicio</th>
                    <th className="py-3 pr-6">Fecha</th>
                    <th className="py-3 pr-6">Estado</th>
                    <th className="py-3 pr-6">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appointment) => (
                    <tr
                      key={appointment.id}
                      className="bg-zinc-950/90 rounded-3xl border border-zinc-800"
                    >
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-zinc-100">
                        <div className="font-semibold">{appointment.customerName}</div>
                        <div className="text-xs text-zinc-500">{appointment.customerPhone}</div>
                        {appointment.notes && (
                          <div className="mt-2 rounded-2xl bg-zinc-900/90 px-3 py-2 text-xs text-zinc-400">
                            {appointment.notes}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-4 text-sm text-zinc-200">
                        {barberMap[appointment.barberId]?.name ?? 'Sin barbero'}
                        <div className="text-xs text-zinc-500">
                          {barberMap[appointment.barberId]?.specialty}
                        </div>
                      </td>
                      <td className="px-3 py-4 text-sm text-zinc-200">
                        {serviceMap[appointment.serviceId]?.name ?? 'Sin servicio'}
                        <div className="text-xs text-zinc-500">
                          {serviceMap[appointment.serviceId]?.durationMin} min · {serviceMap[appointment.serviceId]?.price}
                        </div>
                      </td>
                      <td className="px-3 py-4 text-sm text-zinc-200">
                        {formatDateTime(appointment.startsAt)}
                      </td>
                      <td className="px-3 py-4 text-sm">
                        <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_STYLES[appointment.status]}`}>
                          {STATUS_LABELS[appointment.status]}
                        </span>
                      </td>
                      <td className="px-3 py-4 text-sm">
                        <div className="flex flex-wrap gap-2">
                          {appointment.status === 'PENDING' && (
                            <button
                              className="btn-ghost rounded-full px-3 py-2 text-xs"
                              onClick={() => void changeAppointmentStatus(appointment.id, 'confirm')}
                              disabled={saving}
                            >
                              Confirmar
                            </button>
                          )}
                          {appointment.status === 'CONFIRMED' && (
                            <button
                              className="btn-ghost rounded-full px-3 py-2 text-xs"
                              onClick={() => void changeAppointmentStatus(appointment.id, 'complete')}
                              disabled={saving}
                            >
                              Completar
                            </button>
                          )}
                          {appointment.status !== 'CANCELLED' && (
                            <button
                              className="btn-ghost rounded-full border-red-500/40 text-red-300 hover:text-red-100"
                              onClick={() => void changeAppointmentStatus(appointment.id, 'cancel')}
                              disabled={saving}
                            >
                              Cancelar
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="grid gap-8 xl:grid-cols-[1fr_0.95fr]">
          <section className="card">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-zinc-100">Barberos</h2>
                <p className="mt-1 text-sm text-zinc-500">Administra el equipo de barberos y su estado.</p>
              </div>
              <span className="rounded-full border border-zinc-700 px-4 py-2 text-sm text-zinc-300">
                {barbers.length}
              </span>
            </div>

            <div className="overflow-x-auto pb-4">
              {barbers.length === 0 ? (
                <p className="text-zinc-500">No hay barberos registrados.</p>
              ) : (
                <table className="min-w-full border-separate border-spacing-y-3 text-left text-sm text-zinc-200">
                  <thead className="text-zinc-400">
                    <tr>
                      <th className="px-3 py-3">Nombre</th>
                      <th className="px-3 py-3">Especialidad</th>
                      <th className="px-3 py-3">Estado</th>
                      <th className="px-3 py-3">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {barbers.map((barber) => (
                      <tr key={barber.id} className="rounded-3xl border border-zinc-800 bg-zinc-950/90">
                        <td className="px-3 py-4 font-semibold text-zinc-100">{barber.name}</td>
                        <td className="px-3 py-4 text-zinc-400">{barber.specialty}</td>
                        <td className="px-3 py-4 text-zinc-400">{barber.active ? 'Activo' : 'Inactivo'}</td>
                        <td className="px-3 py-4">
                          <button
                            className="btn-ghost rounded-full px-3 py-2 text-xs text-red-300 hover:text-red-100"
                            onClick={() => void deleteBarber(barber.id)}
                            disabled={saving}
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <form className="mt-8 space-y-4" onSubmit={createBarber}>
              <h3 className="text-xl font-semibold text-zinc-100">Agregar nuevo barbero</h3>
              <div>
                <label className="label" htmlFor="new-barber-name">Nombre</label>
                <input
                  id="new-barber-name"
                  className="input"
                  value={barberForm.name}
                  onChange={(event) => handleBarberChange('name', event.target.value)}
                  required
                  placeholder="Juan Pérez"
                />
              </div>
              <div>
                <label className="label" htmlFor="new-barber-specialty">Especialidad</label>
                <input
                  id="new-barber-specialty"
                  className="input"
                  value={barberForm.specialty}
                  onChange={(event) => handleBarberChange('specialty', event.target.value)}
                  required
                  placeholder="Cortes clásicos"
                />
              </div>
              <div>
                <label className="label" htmlFor="new-barber-photo">Foto (URL)</label>
                <input
                  id="new-barber-photo"
                  className="input"
                  value={barberForm.photoUrl}
                  onChange={(event) => handleBarberChange('photoUrl', event.target.value)}
                  placeholder="https://..."
                />
              </div>
              <button type="submit" className="btn-gold w-full" disabled={saving}>
                {saving ? 'Guardando…' : 'Crear barbero'}
              </button>
            </form>
          </section>

          <section className="card">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-zinc-100">Servicios</h2>
                <p className="mt-1 text-sm text-zinc-500">Gestiona los servicios disponibles para los clientes.</p>
              </div>
              <span className="rounded-full border border-zinc-700 px-4 py-2 text-sm text-zinc-300">
                {services.length}
              </span>
            </div>

            <div className="overflow-x-auto pb-4">
              {services.length === 0 ? (
                <p className="text-zinc-500">No hay servicios registrados.</p>
              ) : (
                <table className="min-w-full border-separate border-spacing-y-3 text-left text-sm text-zinc-200">
                  <thead className="text-zinc-400">
                    <tr>
                      <th className="px-3 py-3">Nombre</th>
                      <th className="px-3 py-3">Duración</th>
                      <th className="px-3 py-3">Precio</th>
                      <th className="px-3 py-3">Estado</th>
                      <th className="px-3 py-3">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.map((service) => (
                      <tr key={service.id} className="rounded-3xl border border-zinc-800 bg-zinc-950/90">
                        <td className="px-3 py-4 font-semibold text-zinc-100">{service.name}</td>
                        <td className="px-3 py-4 text-zinc-400">{service.durationMin} min</td>
                        <td className="px-3 py-4 text-zinc-400">{service.price}</td>
                        <td className="px-3 py-4 text-zinc-400">{service.active ? 'Activo' : 'Inactivo'}</td>
                        <td className="px-3 py-4">
                          <button
                            className="btn-ghost rounded-full px-3 py-2 text-xs text-red-300 hover:text-red-100"
                            onClick={() => void deleteService(service.id)}
                            disabled={saving}
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <form className="mt-8 space-y-4" onSubmit={createService}>
              <h3 className="text-xl font-semibold text-zinc-100">Agregar nuevo servicio</h3>
              <div>
                <label className="label" htmlFor="new-service-name">Nombre</label>
                <input
                  id="new-service-name"
                  className="input"
                  value={serviceForm.name}
                  onChange={(event) => handleServiceChange('name', event.target.value)}
                  required
                  placeholder="Corte clásico"
                />
              </div>
              <div>
                <label className="label" htmlFor="new-service-description">Descripción</label>
                <input
                  id="new-service-description"
                  className="input"
                  value={serviceForm.description}
                  onChange={(event) => handleServiceChange('description', event.target.value)}
                  placeholder="Incluye lavado y peinado"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="new-service-duration">Duración (min)</label>
                  <input
                    id="new-service-duration"
                    className="input"
                    type="number"
                    min={1}
                    value={serviceForm.durationMin}
                    onChange={(event) => handleServiceChange('durationMin', event.target.value)}
                    required
                    placeholder="45"
                  />
                </div>
                <div>
                  <label className="label" htmlFor="new-service-price">Precio (centavos)</label>
                  <input
                    id="new-service-price"
                    className="input"
                    type="number"
                    min={0}
                    value={serviceForm.priceCents}
                    onChange={(event) => handleServiceChange('priceCents', event.target.value)}
                    required
                    placeholder="2500"
                  />
                </div>
              </div>
              <button type="submit" className="btn-gold w-full" disabled={saving}>
                {saving ? 'Guardando…' : 'Crear servicio'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

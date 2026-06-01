import type { AppointmentStatus } from './types';

/** Formatea una fecha ISO a un string legible en español. */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('es-CO', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDING: 'Pendiente',
  CONFIRMED: 'Confirmada',
  COMPLETED: 'Completada',
  CANCELLED: 'Cancelada',
};

export const STATUS_STYLES: Record<AppointmentStatus, string> = {
  PENDING: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  CONFIRMED: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  COMPLETED: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  CANCELLED: 'bg-zinc-600/20 text-zinc-400 border-zinc-600/40',
};

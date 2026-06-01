import { Suspense } from 'react';
import { BookingForm } from './booking-form';

export default function BookPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <div className="mx-auto mb-8 max-w-2xl text-center">
        <h1 className="font-display text-4xl font-bold text-zinc-100">
          Reserva tu cita
        </h1>
        <p className="mt-2 text-zinc-500">
          Completa el formulario y elige el horario que más te convenga.
        </p>
      </div>
      <Suspense fallback={<p className="text-center text-zinc-500">Cargando…</p>}>
        <BookingForm />
      </Suspense>
    </div>
  );
}

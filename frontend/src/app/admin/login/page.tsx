'use client';

import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { loginAdmin, isAdminLoggedIn } from '@/lib/adminAuth';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAdminLoggedIn()) {
      router.replace('/admin/dashboard');
    }
  }, [router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const success = loginAdmin(username.trim(), password);
    if (success) {
      router.replace('/admin/dashboard');
      return;
    }

    setError('Usuario o contraseña incorrectos.');
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-ink-950 text-zinc-100">
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-6 py-12">
        <div className="card border-gold-500/30 bg-ink-900/95 p-10 shadow-soft">
          <div className="mb-8 space-y-3">
            <p className="text-sm uppercase tracking-[0.3em] text-gold-300">Acceso administrativo</p>
            <h1 className="text-4xl font-bold text-zinc-50">Ingresar como administrador</h1>
            <p className="max-w-2xl text-zinc-400">
              Usa las credenciales académicas para acceder al panel y administrar citas,
              barberos y servicios.
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="label" htmlFor="username">
                Usuario
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                className="input"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="admin"
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="password">
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                className="input"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="admin123"
                required
              />
            </div>

            {error && (
              <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}

            <button type="submit" className="btn-gold w-full" disabled={submitting}>
              {submitting ? 'Validando…' : 'Ingresar'}
            </button>
          </form>

          <div className="mt-8 flex flex-col gap-3 text-sm text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
            <p>Credenciales de acceso:</p>
            <p className="font-semibold text-zinc-100">admin / admin123</p>
          </div>

          <div className="mt-8 border-t border-zinc-800 pt-6 text-sm text-zinc-500">
            <Link href="/" className="text-gold-300 hover:text-gold-200">
              Volver a la barbería
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

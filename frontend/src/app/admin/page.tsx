'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isAdminLoggedIn } from '@/lib/adminAuth';

export default function AdminRootPage() {
  const router = useRouter();

  useEffect(() => {
    if (isAdminLoggedIn()) {
      router.replace('/admin/dashboard');
    } else {
      router.replace('/admin/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-ink-950 text-zinc-100">
      <div className="mx-auto flex min-h-screen max-w-4xl items-center justify-center px-6 py-12">
        <div className="rounded-3xl border border-zinc-800 bg-ink-900/95 p-10 text-center shadow-soft">
          <p className="text-sm uppercase tracking-[0.3em] text-gold-300">Redirigiendo...</p>
          <h1 className="mt-4 text-3xl font-bold text-zinc-100">Un momento, por favor</h1>
          <p className="mt-3 text-zinc-500">
            Cargando el panel administrativo seguro.
          </p>
        </div>
      </div>
    </div>
  );
}

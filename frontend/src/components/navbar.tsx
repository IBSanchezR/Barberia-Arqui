'use client';

import type { MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const links = [
  { href: '/services', label: 'Servicios' },
  { href: '/barbers', label: 'Barberos' },
  { href: '/appointments', label: 'Mis citas' },
];

export function Navbar() {
  const router = useRouter();
  const [clickCount, setClickCount] = useState(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleLogoClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const nextCount = clickCount + 1;
    setClickCount(nextCount);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => setClickCount(0), 1200);

    if (nextCount >= 3) {
      setClickCount(0);
      router.push('/admin/login');
      return;
    }

    router.push('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800 bg-ink-950/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2" onClick={handleLogoClick}>
          <span className="text-2xl">🪒</span>
          <span className="font-display text-xl font-bold tracking-wide text-zinc-100">
            Barbería <span className="text-gold-400">Clásica</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-zinc-300 transition hover:text-gold-400"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <Link href="/book" className="btn-gold !px-5 !py-2 text-sm">
          Reservar
        </Link>
      </nav>
    </header>
  );
}

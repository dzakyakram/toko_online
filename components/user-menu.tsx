'use client';

import { ChevronDown, Heart, LogOut, Package, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';

export function UserMenu() {
  const { user, profile, loading, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  if (loading) {
    return <span className="hidden size-10 animate-pulse rounded-full bg-cream-200 sm:block" aria-hidden />;
  }

  if (!user) {
    return (
      <Link
        href="/masuk"
        aria-label="Masuk ke akun"
        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-ink/20 px-3 text-xs font-semibold uppercase tracking-[0.08em] text-ink transition hover:border-ink hover:bg-ink hover:text-cream-50 sm:px-4"
      >
        <UserRound size={16} />
        <span className="hidden sm:inline">Masuk</span>
      </Link>
    );
  }

  const name = profile?.fullName || user.email?.split('@')[0] || 'Akun KARSA';
  const initial = name.trim().charAt(0).toUpperCase() || 'K';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Menu akun ${name}`}
        className="flex min-h-11 items-center gap-1 rounded-full border border-ink/15 bg-cream-200 py-1 pl-1 pr-2 text-ink transition hover:border-terracotta"
      >
        <span className="grid size-8 place-items-center rounded-full bg-ink font-serif text-sm text-cream-50">
          {initial}
        </span>
        <ChevronDown size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+10px)] z-[60] w-60 overflow-hidden rounded-xl border border-ink/10 bg-cream-50 shadow-[0_20px_50px_-20px_rgba(34,32,29,0.5)] animate-fade-up"
        >
          <div className="border-b border-ink/10 px-5 py-4">
            <p className="truncate font-serif text-base">{name}</p>
            <p className="mt-1 truncate text-xs text-ink-muted">{user.email}</p>
          </div>
          <div className="py-2">
            {[
              { href: '/akun', label: 'Akun Saya', icon: UserRound },
              { href: '/pesanan', label: 'Pesanan Saya', icon: Package },
              { href: '/wishlist', label: 'Wishlist', icon: Heart },
            ].map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-5 py-3 text-sm text-ink-soft transition hover:bg-cream-100 hover:text-terracotta"
              >
                <Icon size={16} /> {label}
              </Link>
            ))}
          </div>
          <div className="border-t border-ink/10 p-2">
            <button
              type="button"
              role="menuitem"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await signOut();
                } finally {
                  setBusy(false);
                  setOpen(false);
                }
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-terracotta transition hover:bg-terracotta/5 disabled:opacity-50"
            >
              <LogOut size={16} /> {busy ? 'Keluar...' : 'Keluar'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

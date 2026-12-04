'use client';

import { ArrowRight, MapPin, Package, UserRound } from 'lucide-react';
import Link from 'next/link';
import { Breadcrumb } from '@/components/breadcrumb';
import { SplitHeading } from '@/components/split-heading';
import { containerClass } from '@/lib/styles';
import { addressLabel } from '@/components/address-picker';
import { useAuth } from '@/hooks/use-auth';

const QUICK_LINKS = [
  { href: '/akun/profil', label: 'Profil Saya', note: 'Ubah nama dan nomor WhatsApp', icon: UserRound },
  { href: '/akun/alamat', label: 'Daftar Alamat', note: 'Atur alamat pengiriman', icon: MapPin },
  { href: '/pesanan', label: 'Pesanan Saya', note: 'Lihat riwayat pesanan', icon: Package },
];

export function AccountView() {
  const { user, profile, addresses, loading } = useAuth();

  if (loading) {
    return <div className={`${containerClass} py-16 text-sm text-ink-muted`}>Memuat akun...</div>;
  }

  const name = profile?.fullName || user?.email?.split('@')[0] || 'Pelanggan KARSA';
  const primary = addresses.find((address) => address.isPrimary) ?? addresses[0];

  return (
    <div className={containerClass}>
      <div className="py-10">
        <Breadcrumb items={[{ label: 'Akun Saya' }]} />
      </div>

      <SplitHeading as="h1" className="font-serif text-3xl sm:text-4xl">
        {`Halo, ${name.split(' ')[0]}`}
      </SplitHeading>
      <p className="mt-2 text-sm text-ink-muted">Kelola profil, alamat, dan pesananmu dalam satu tempat.</p>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {QUICK_LINKS.map(({ href, label, note, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-4 rounded-xl border border-ink/10 bg-cream-100 p-5 transition hover:border-terracotta hover:shadow-[0_16px_36px_-24px_rgba(34,32,29,0.7)]"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-cream-200 text-terracotta">
                <Icon size={19} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-serif text-lg">{label}</span>
                <span className="mt-0.5 block text-xs text-ink-muted">{note}</span>
              </span>
              <ArrowRight size={17} className="text-ink-muted" />
            </Link>
          ))}
        </div>

        <aside className="space-y-6">
          <div className="rounded-xl border border-ink/10 bg-cream-100 p-6">
            <p className="text-xs uppercase tracking-[0.18em] text-terracotta">Akun</p>
            <p className="mt-3 font-serif text-lg">{name}</p>
            <p className="mt-1 break-all text-xs text-ink-muted">{user?.email}</p>
            <p className="mt-3 text-sm text-ink-soft">{profile?.phone || 'Nomor WhatsApp belum diisi'}</p>
          </div>
          <div className="rounded-xl border border-ink/10 p-6">
            <p className="text-xs uppercase tracking-[0.18em] text-terracotta">Alamat Utama</p>
            {primary ? (
              <>
                <p className="mt-3 font-medium">{primary.recipient}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{addressLabel(primary)}</p>
                <p className="mt-2 text-xs text-ink-muted">{primary.phone}</p>
              </>
            ) : (
              <p className="mt-3 text-sm text-ink-muted">Belum ada alamat tersimpan.</p>
            )}
            <Link href="/akun/alamat" className="mt-4 inline-block text-xs font-semibold text-terracotta hover:underline">
              Kelola alamat →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

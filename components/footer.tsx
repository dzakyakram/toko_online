import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
import Link from 'next/link';
import { STUDIO_ADDRESS } from '@/lib/constants';
import { containerClass } from '@/lib/styles';

const links = [
  { href: '/katalog', label: 'Semua Koleksi' },
  { href: '/koleksi', label: 'Koleksi' },
  { href: '/tentang', label: 'Tentang Kami' },
  { href: '/jurnal', label: 'Jurnal Studio' },
  { href: '/pesanan', label: 'Pesanan Saya' },
  { href: '/akun', label: 'Akun Saya' },
  { href: '/masuk', label: 'Masuk' },
  { href: '/daftar', label: 'Daftar' },
];

export function Footer({ compact = false }: { compact?: boolean }) {
  return (
    <footer className="mt-16 border-t border-ink/10 bg-cream-100">
      <div className={`${containerClass} py-10`}>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-sm">
            <p className="font-serif text-2xl tracking-[0.18em]">KARSA</p>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              Busana serat alami yang dijahit dalam jumlah kecil oleh penjahit lokal. Dibuat untuk
              dipakai lama, bukan untuk 1 musim saja.
            </p>
          </div>
          {!compact && (
            <div className="grid gap-8 text-sm sm:grid-cols-2 sm:gap-16">
              <div>
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
                  Jelajahi
                </p>
                <ul className="space-y-2.5 text-ink-soft">
                  {links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="hover:text-terracotta">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
                  Studio
                </p>
                <ul className="space-y-3 text-ink-soft">
                  <li className="flex gap-2">
                    <MapPin size={16} className="mt-0.5 shrink-0" />
                    <span>{STUDIO_ADDRESS}</span>
                  </li>
                  <li className="flex gap-2">
                    <Phone size={16} className="mt-0.5 shrink-0" />
                    <span>0821-8147-2950</span>
                  </li>
                  <li className="flex gap-2">
                    <Mail size={16} className="mt-0.5 shrink-0" />
                    <span className="break-all">dzakyakram58@gmail.com</span>
                  </li>
                  <li className="flex gap-2">
                    <Instagram size={16} className="mt-0.5 shrink-0" />
                    <span>@dzakyakram_</span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-ink/10 pt-5 text-xs text-ink-muted sm:flex-row sm:justify-between">
          <p>© 2026 KARSA Studio</p>
          <p>Pesanan dibuat dengan seksama, dikirim dengan aman.</p>
        </div>
      </div>
    </footer>
  );
}

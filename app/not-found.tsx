import { ArrowLeft, SearchX } from 'lucide-react';
import Link from 'next/link';
import { Footer } from '@/components/footer';
import { btnPrimary, containerClass } from '@/lib/styles';

export default function NotFound() {
  return (
    <>
      <div className={`${containerClass} py-24`}>
        <div className="mx-auto max-w-lg text-center">
          <SearchX size={40} strokeWidth={1.5} className="mx-auto text-terracotta" />
          <p className="mt-6 text-xs uppercase tracking-[0.24em] text-terracotta">404</p>
          <h1 className="mt-3 font-serif text-3xl">Halaman tidak ditemukan</h1>
          <p className="mt-3 text-sm text-ink-muted">
            Alamat yang kamu cari tidak tersedia. Kembali ke beranda untuk mulai menjelajah.
          </p>
          <Link href="/" className={`${btnPrimary} mt-8 inline-flex`}>
            <ArrowLeft size={16} /> Kembali ke Beranda
          </Link>
        </div>
      </div>
      <Footer />
    </>
  );
}

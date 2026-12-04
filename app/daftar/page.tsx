import { Suspense } from 'react';
import { AuthForm } from '@/components/auth-form';
import { Footer } from '@/components/footer';
import { containerClass } from '@/lib/styles';

export const metadata = {
  title: 'Daftar',
  description: 'Buat akun KARSA untuk menyimpan keranjang, alamat, dan riwayat pesanan.',
};

export default function DaftarPage() {
  return (
    <>
      <Suspense fallback={<div className={`${containerClass} py-16 text-sm text-ink-muted`}>Memuat halaman daftar...</div>}>
        <AuthForm mode="daftar" />
      </Suspense>
      <Footer compact />
    </>
  );
}

import { Suspense } from 'react';
import { AuthForm } from '@/components/auth-form';
import { Footer } from '@/components/footer';
import { containerClass } from '@/lib/styles';

export const metadata = {
  title: 'Masuk',
  description: 'Masuk ke akun KARSA untuk melanjutkan checkout dan melihat pesanan.',
};

export default function MasukPage() {
  return (
    <>
      <Suspense fallback={<div className={`${containerClass} py-16 text-sm text-ink-muted`}>Memuat halaman masuk...</div>}>
        <AuthForm mode="masuk" />
      </Suspense>
      <Footer compact />
    </>
  );
}

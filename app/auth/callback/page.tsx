import { Suspense } from 'react';
import { AuthCallback } from '@/components/auth-callback';
import { Footer } from '@/components/footer';
import { containerClass } from '@/lib/styles';

export const metadata = {
  title: 'Verifikasi Akun',
};

export default function AuthCallbackPage() {
  return (
    <>
      <Suspense fallback={<div className={`${containerClass} py-16 text-sm text-ink-muted`}>Memverifikasi...</div>}>
        <AuthCallback />
      </Suspense>
      <Footer compact />
    </>
  );
}

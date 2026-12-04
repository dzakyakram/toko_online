'use client';

import { AlertCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { btnPrimary, containerClass } from '@/lib/styles';
import { getBrowserClient } from '@/lib/supabase/client';
import { safeNextPath } from '@/lib/validation';

export function AuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const code = searchParams.get('code');
  const type = searchParams.get('type');
  const next = safeNextPath(searchParams.get('next'), type === 'recovery' ? '/atur-ulang-sandi' : '/akun');
  const [error, setError] = useState('');

  useEffect(() => {
    const supabase = getBrowserClient();
    if (!supabase) {
      setError('Supabase belum dikonfigurasi. Isi .env.local terlebih dahulu.');
      return;
    }
    if (!code) {
      setError('Tautan tidak memuat kode verifikasi. Silakan minta tautan baru.');
      return;
    }

    let active = true;
    supabase.auth
      .exchangeCodeForSession(code)
      .then(({ error: exchangeError }) => {
        if (!active) return;
        if (exchangeError) {
          setError(exchangeError.message);
          return;
        }
        router.replace(next);
        router.refresh();
      })
      .catch(() => {
        if (active) setError('Tautan tidak valid atau sudah kedaluwarsa.');
      });

    return () => {
      active = false;
    };
  }, [code, next, router]);

  return (
    <div className={containerClass}>
      <div className="mx-auto max-w-md py-24 text-center">
        {error ? (
          <>
            <AlertCircle size={32} className="mx-auto text-terracotta" />
            <h1 className="mt-4 font-serif text-2xl">Verifikasi gagal</h1>
            <p className="mt-2 text-sm text-ink-muted">{error}</p>
            <Link href="/masuk" className={`${btnPrimary} mt-6`}>Kembali ke Masuk</Link>
          </>
        ) : (
          <>
            <Loader2 size={32} className="mx-auto animate-spin text-terracotta" />
            <h1 className="mt-4 font-serif text-2xl">Memverifikasi tautan...</h1>
            <p className="mt-2 text-sm text-ink-muted">Mohon tunggu sebentar.</p>
          </>
        )}
      </div>
    </div>
  );
}

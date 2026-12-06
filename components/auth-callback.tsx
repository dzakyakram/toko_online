'use client';

import { AlertCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { btnPrimary, containerClass } from '@/lib/styles';
import { getBrowserClient } from '@/lib/supabase/client';
import { safeNextPath } from '@/lib/validation';

type OtpType = 'recovery' | 'invite' | 'magiclink' | 'signup' | 'email_change' | 'email';

const OTP_TYPES: OtpType[] = ['recovery', 'invite', 'magiclink', 'signup', 'email_change', 'email'];

function otpTypeFrom(value: string | null): OtpType {
  return OTP_TYPES.includes(value as OtpType) ? (value as OtpType) : 'recovery';
}

/** Ubah error teknis Supabase menjadi pesan yang bisa ditindaklanjuti pengguna. */
function friendlyAuthError(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes('code verifier') || normalized.includes('pkce')) {
    return 'Tautan ini harus dibuka di browser dan perangkat yang sama dengan saat kamu meminta atur ulang kata sandi. Minta tautan baru, lalu buka langsung dari browser tersebut — jangan lewat aplikasi email atau mode incognito.';
  }
  if (normalized.includes('expired') || normalized.includes('invalid') || normalized.includes('not found')) {
    return 'Tautan sudah kedaluwarsa atau pernah dipakai. Minta tautan atur ulang baru dari halaman lupa kata sandi.';
  }
  return message;
}

export function AuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  // Hanya alur atur ulang kata sandi yang memakai halaman ini.
  const next = safeNextPath(
    searchParams.get('next'),
    type === 'recovery' || tokenHash || code ? '/atur-ulang-sandi' : '/akun',
  );
  const [error, setError] = useState('');
  const startedRef = useRef(false);

  useEffect(() => {
    // Cegah pertukaran ganda, termasuk dari efek ganda React Strict Mode.
    if (startedRef.current) return;
    startedRef.current = true;

    const supabase = getBrowserClient();
    if (!supabase) {
      setError('Supabase belum dikonfigurasi. Isi .env.local terlebih dahulu.');
      return;
    }
    if (!code && !tokenHash) {
      setError('Tautan tidak memuat kode verifikasi. Silakan minta tautan baru.');
      return;
    }

    const verify = async () => {
      // token_hash tidak butuh PKCE verifier, jadi aman dibuka di perangkat lain.
      const verifyError = tokenHash
        ? (await supabase.auth.verifyOtp({ type: otpTypeFrom(type), token_hash: tokenHash })).error
        : (await supabase.auth.exchangeCodeForSession(code as string)).error;

      if (verifyError) {
        setError(friendlyAuthError(verifyError.message));
        return;
      }

      router.replace(next);
      router.refresh();
    };

    verify().catch(() => {
      setError('Tautan tidak valid atau sudah kedaluwarsa.');
    });
  }, [code, tokenHash, type, next, router]);

  return (
    <div className={containerClass}>
      <div className="mx-auto max-w-md py-24 text-center">
        {error ? (
          <>
            <AlertCircle size={32} className="mx-auto text-terracotta" />
            <h1 className="mt-4 font-serif text-2xl">Verifikasi gagal</h1>
            <p className="mt-2 text-sm text-ink-muted">{error}</p>
            <Link href="/lupa-sandi" className={`${btnPrimary} mt-6`}>
              Minta Tautan Baru
            </Link>
            <p className="mt-3 text-xs text-ink-soft">
              <Link href="/masuk" className="font-semibold text-terracotta hover:underline">
                Kembali ke Masuk
              </Link>
            </p>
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

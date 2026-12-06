'use client';

import { AlertCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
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
  const searchParams = useSearchParams();
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  // Kosong berarti belum ada tujuan eksplisit; ditentukan setelah membaca hash.
  const nextParam = safeNextPath(searchParams.get('next'), '');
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

    // Implicit flow menaruh token di fragment (#access_token=...), bukan query.
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token');
    const hashType = hashParams.get('type');
    const hashError = hashParams.get('error_description') ?? hashParams.get('error');

    if (!code && !tokenHash && !accessToken) {
      setError(
        hashError
          ? friendlyAuthError(hashError)
          : 'Tautan tidak memuat kode verifikasi. Silakan minta tautan baru.',
      );
      return;
    }

    const destination =
      nextParam ||
      (type === 'recovery' || hashType === 'recovery' || tokenHash || code || accessToken
        ? '/atur-ulang-sandi'
        : '/akun');

    const verify = async () => {
      let verifyError: Error | null = null;

      if (tokenHash) {
        verifyError = (await supabase.auth.verifyOtp({ type: otpTypeFrom(type), token_hash: tokenHash })).error;
      } else if (code) {
        verifyError = (await supabase.auth.exchangeCodeForSession(code)).error;
      } else if (accessToken && refreshToken) {
        verifyError = (
          await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
        ).error;
      } else {
        setError('Tautan tidak lengkap. Silakan minta tautan atur ulang baru.');
        return;
      }

      if (verifyError) {
        setError(friendlyAuthError(verifyError.message));
        return;
      }

      // Jangan biarkan token tertinggal di address bar atau riwayat browser.
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }

      // Muat ulang penuh agar AuthProvider membaca sesi dari cookie yang baru
      // ditulis setSession. Ini mencegah halaman tujuan sempat menampilkan
      // "tautan tidak valid" karena state provider belum diperbarui.
      window.location.replace(destination);
    };

    verify().catch(() => {
      setError('Tautan tidak valid atau sudah kedaluwarsa.');
    });
  }, [code, tokenHash, type, nextParam]);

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

'use client';

import { AlertCircle, ArrowRight, Check, Mail } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { SplitHeading } from '@/components/split-heading';
import { btnPrimary, containerClass, inputClass, labelClass } from '@/lib/styles';
import { getPasswordResetClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/use-auth';

export function ForgotPasswordForm() {
  const { configured } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const supabase = getPasswordResetClient();
    if (!supabase) {
      setError('Supabase belum dikonfigurasi. Isi .env.local terlebih dahulu.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        // Memakai implicit flow (lihat getPasswordResetClient), sehingga tautan
        // bawaan Supabase membawa token di fragment dan tetap bisa dibuka di
        // browser/perangkat lain.
        redirectTo: `${window.location.origin}/auth/callback`,
      });
      if (resetError) throw new Error(resetError.message);
      setSent(true);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'Tautan atur ulang gagal dikirim.';
      // Supabase menolak domain placeholder seperti example.com karena tidak
      // bisa dikirimi email; tampilkan pesan yang mudah dipahami.
      setError(
        /email address .* is invalid/i.test(message)
          ? 'Alamat email ini tidak bisa dikirimi tautan atur ulang. Gunakan alamat email aktif, misalnya Gmail.'
          : message,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={containerClass}>
      <div className="mx-auto max-w-lg py-16">
        <div className="rounded-xl border border-ink/10 bg-cream-100 p-8 sm:p-10">
          <p className="mb-3 text-xs uppercase tracking-[0.22em] text-terracotta">Atur Ulang Kata Sandi</p>
          <SplitHeading as="h1" className="font-serif text-3xl">Lupa Kata Sandi?</SplitHeading>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            Masukkan email akunmu. Kami akan mengirim tautan untuk membuat kata sandi baru.
          </p>

          {!configured && (
            <p role="alert" className="mt-6 flex gap-2 rounded-lg border border-terracotta/30 bg-terracotta/5 p-4 text-xs text-terracotta-dark">
              <AlertCircle size={16} className="shrink-0" />
              Supabase belum dikonfigurasi. Isi <code>NEXT_PUBLIC_SUPABASE_URL</code> dan anon key di <code>.env.local</code>.
            </p>
          )}

          {sent ? (
            <div className="mt-8 rounded-lg border border-terracotta/25 bg-cream-50 p-6 text-center">
              <Check size={28} className="mx-auto text-terracotta" />
              <p className="mt-3 font-serif text-xl">Periksa emailmu</p>
              <p className="mt-2 text-sm text-ink-muted">
                Tautan atur ulang dikirim ke <strong>{email}</strong>. Buka tautan tersebut untuk membuat kata sandi baru.
              </p>
              <Link href="/masuk" className={`${btnPrimary} mt-6 w-full`}>
                Kembali ke halaman masuk <ArrowRight />
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-8 space-y-5">
              <div>
                <label htmlFor="reset-email" className={labelClass}>Email</label>
                <input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  className={inputClass}
                  placeholder="nama@email.com"
                  required
                />
              </div>
              {error && (
                <p role="alert" className="flex gap-2 text-xs font-medium text-terracotta">
                  <AlertCircle size={15} className="shrink-0" /> {error}
                </p>
              )}
              <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>
                <Mail size={17} /> {busy ? 'Mengirim...' : 'Kirim Tautan Atur Ulang'}
              </button>
              <p className="text-center text-xs text-ink-soft">
                Ingat kata sandi? <Link href="/masuk" className="font-semibold text-terracotta hover:underline">Masuk</Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

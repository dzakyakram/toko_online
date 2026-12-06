'use client';

import { AlertCircle, ArrowRight, Check, KeyRound } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { PasswordInput } from '@/components/password-input';
import { SplitHeading } from '@/components/split-heading';
import { btnPrimary, containerClass } from '@/lib/styles';
import { getBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/use-auth';

export function ResetPasswordForm() {
  const router = useRouter();
  const { user, loading, configured } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak sama.');
      return;
    }
    if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Kata sandi minimal 8 karakter dan memuat huruf serta angka.');
      return;
    }
    const supabase = getBrowserClient();
    if (!supabase) {
      setError('Supabase belum dikonfigurasi.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw new Error(updateError.message);
      setDone(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Kata sandi gagal diperbarui.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={containerClass}>
      <div className="mx-auto max-w-lg py-16">
        <div className="rounded-xl border border-ink/10 bg-cream-100 p-8 sm:p-10">
          <p className="mb-3 text-xs uppercase tracking-[0.22em] text-terracotta">Kata Sandi Baru</p>
          <SplitHeading as="h1" className="font-serif text-3xl">Buat Kata Sandi Baru</SplitHeading>

          {!configured && (
            <p role="alert" className="mt-6 flex gap-2 rounded-lg border border-terracotta/30 bg-terracotta/5 p-4 text-xs text-terracotta-dark">
              <AlertCircle size={16} className="shrink-0" /> Supabase belum dikonfigurasi.
            </p>
          )}

          {!loading && !user ? (
            <div className="mt-8 rounded-lg border border-terracotta/25 bg-cream-50 p-6 text-center">
              <AlertCircle size={28} className="mx-auto text-terracotta" />
              <p className="mt-3 font-serif text-xl">Tautan tidak valid</p>
              <p className="mt-2 text-sm text-ink-muted">
                Sesi atur ulang tidak ditemukan atau sudah kedaluwarsa. Minta tautan baru dari halaman lupa kata sandi.
              </p>
              <Link href="/lupa-sandi" className={`${btnPrimary} mt-6 w-full`}>
                Minta Tautan Baru <ArrowRight />
              </Link>
            </div>
          ) : done ? (
            <div className="mt-8 rounded-lg border border-terracotta/25 bg-cream-50 p-6 text-center">
              <Check size={28} className="mx-auto text-terracotta" />
              <p className="mt-3 font-serif text-xl">Kata sandi diperbarui</p>
              <p className="mt-2 text-sm text-ink-muted">Kamu bisa masuk menggunakan kata sandi baru.</p>
              <button type="button" onClick={() => router.push('/akun')} className={`${btnPrimary} mt-6 w-full`}>
                Lanjut ke Akun <ArrowRight />
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-8 space-y-5">
              <input
                type="email"
                name="username"
                autoComplete="username"
                value={user?.email ?? ''}
                readOnly
                hidden
              />
              <PasswordInput id="reset-password" label="Kata Sandi Baru" value={password} onChange={setPassword} autoComplete="new-password" />
              <PasswordInput id="reset-password-confirm" label="Konfirmasi Kata Sandi" value={confirmPassword} onChange={setConfirmPassword} autoComplete="new-password" />
              {error && (
                <p role="alert" className="flex gap-2 text-xs font-medium text-terracotta">
                  <AlertCircle size={15} className="shrink-0" /> {error}
                </p>
              )}
              <button type="submit" disabled={busy || loading} className={`${btnPrimary} w-full`}>
                <KeyRound size={17} /> {busy ? 'Menyimpan...' : loading ? 'Menyiapkan...' : 'Simpan Kata Sandi'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

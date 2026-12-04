'use client';

import { AlertCircle, ArrowRight, LogIn, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { PasswordInput } from '@/components/password-input';
import { SplitHeading } from '@/components/split-heading';
import { DEMO_ACCOUNT } from '@/lib/constants';
import { btnOutline, btnPrimary, containerClass, inputClass, labelClass } from '@/lib/styles';
import { firstZodError, safeNextPath, signUpSchema } from '@/lib/validation';
import { useAuth } from '@/hooks/use-auth';

type Mode = 'masuk' | 'daftar';

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, signUp, signInDemo, configured } = useAuth();
  const next = safeNextPath(searchParams.get('next'), '/akun');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const configError = searchParams.get('error') === 'konfigurasi' || !configured;

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await action();
      router.push(next);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void run(async () => {
      if (mode === 'masuk') {
        await signIn(email, password);
        return;
      }
      const parsed = signUpSchema.safeParse({ fullName, email, phone, password, confirmPassword });
      if (!parsed.success) throw new Error(firstZodError(parsed.error));
      await signUp(parsed.data);
    });
  };

  const isLogin = mode === 'masuk';

  return (
    <div className={containerClass}>
      <div className="grid min-h-[620px] items-stretch gap-0 overflow-hidden rounded-xl border border-ink/10 bg-cream-50 lg:grid-cols-2">
        <div className="relative hidden min-h-[420px] lg:block">
          <div className="absolute inset-0 bg-ink" />
          <div className="absolute inset-0 flex flex-col justify-between p-12 text-cream-100">
            <p className="text-xs uppercase tracking-[0.28em] text-terracotta-light">KARSA Studio</p>
            <div>
              <p className="font-serif text-4xl leading-tight">
                Pakaian yang dibuat perlahan, dipakai setiap hari.
              </p>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-cream-200/80">
                Masuk untuk menyimpan alamat, keranjang, dan riwayat pesananmu di satu akun.
              </p>
            </div>
            <p className="text-xs text-cream-200/60">Serat alami · Jahitan lokal · Medan</p>
          </div>
        </div>

        <div className="flex items-center justify-center px-5 py-12 sm:px-10">
          <div className="w-full max-w-md">
            <p className="mb-3 text-[11px] uppercase tracking-[0.24em] text-terracotta">
              {isLogin ? 'Selamat datang kembali' : 'Bergabung dengan KARSA'}
            </p>
            <SplitHeading as="h1" className="font-serif text-3xl sm:text-4xl">
              {isLogin ? 'Masuk ke Akun' : 'Buat Akun Baru'}
            </SplitHeading>
            <p className="mt-3 text-sm text-ink-muted">
              {isLogin
                ? 'Masuk untuk melanjutkan checkout dan melihat pesananmu.'
                : 'Daftar sekali, lalu nikmati checkout yang terisi otomatis.'}
            </p>

            {configError && (
              <div role="alert" className="mt-6 flex gap-3 rounded-lg border border-terracotta/30 bg-terracotta/5 p-4 text-xs leading-relaxed text-terracotta-dark">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                <span>
                  Supabase belum dikonfigurasi. Salin <code>.env.example</code> menjadi <code>.env.local</code>,
                  lalu isi URL dan anon key project Supabase-mu.
                </span>
              </div>
            )}

            {error && (
              <p role="alert" className="mt-6 flex gap-2 text-xs font-medium text-terracotta">
                <AlertCircle size={15} className="shrink-0" /> {error}
              </p>
            )}

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              {!isLogin && (
                <div>
                  <label htmlFor="fullName" className={labelClass}>Nama Lengkap</label>
                  <input
                    id="fullName"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    autoComplete="name"
                    className={inputClass}
                    placeholder="Masukan Nama Lengkap"
                    required
                  />
                </div>
              )}
              <div>
                <label htmlFor="email" className={labelClass}>Email</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  className={inputClass}
                  placeholder="nama@email.com"
                  required
                />
              </div>
              {!isLogin && (
                <div>
                  <label htmlFor="phone" className={labelClass}>Nomor WhatsApp</label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    autoComplete="tel"
                    className={inputClass}
                    placeholder="0812-3456-7890"
                    required
                  />
                </div>
              )}
              <PasswordInput
                id="password"
                label="Kata Sandi"
                value={password}
                onChange={setPassword}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
              />
              {!isLogin && (
                <PasswordInput
                  id="confirmPassword"
                  label="Konfirmasi Kata Sandi"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  autoComplete="new-password"
                />
              )}
              <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>
                {isLogin ? <LogIn size={17} /> : <UserPlus size={17} />}
                {busy ? 'Memproses...' : isLogin ? 'Masuk' : 'Daftar'}
                {!busy && <ArrowRight size={17} />}
              </button>
            </form>

            {isLogin && (
              <div className="mt-6 border-t border-ink/10 pt-6">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void run(signInDemo)}
                  className={`${btnOutline} w-full`}
                >
                  Masuk sebagai akun demo
                </button>
                <p className="mt-2 text-center text-[11px] text-ink-muted">
                  {DEMO_ACCOUNT.email} · kata sandi dibagikan di README
                </p>
                <Link href="/lupa-sandi" className="mt-4 block text-center text-xs text-ink-soft underline-offset-2 hover:text-terracotta hover:underline">
                  Lupa kata sandi?
                </Link>
              </div>
            )}

            <p className="mt-7 text-center text-xs text-ink-soft">
              {isLogin ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
              <Link
                href={`${isLogin ? '/daftar' : '/masuk'}?next=${encodeURIComponent(next)}`}
                className="font-semibold text-terracotta underline-offset-2 hover:underline"
              >
                {isLogin ? 'Daftar sekarang' : 'Masuk'}
              </Link>
            </p>
          </div>
        </div>
      </div>
      {!isLogin && (
        <p className="mt-4 text-center text-[11px] text-ink-muted">
          Dengan daftar, kamu menyetujui penggunaan data untuk keperluan pesanan dalam prototipe ini.
        </p>
      )}
    </div>
  );
}

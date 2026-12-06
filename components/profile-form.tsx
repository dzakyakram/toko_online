'use client';

import { AlertCircle, Check, KeyRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { changePassword, saveProfile } from '@/app/actions/account';
import { useToast } from '@/components/toast-provider';
import { PasswordInput } from '@/components/password-input';
import { btnSmPrimary, inputClass, labelClass } from '@/lib/styles';
import { firstZodError, profileSchema } from '@/lib/validation';
import { useAuth } from '@/hooks/use-auth';

export function ProfileForm() {
  const toast = useToast();
  const { user, profile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const profileName = profile?.fullName ?? '';
  const profilePhone = profile?.phone ?? '';

  useEffect(() => {
    setFullName(profileName);
    setPhone(profilePhone);
  }, [profileName, profilePhone]);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = profileSchema.safeParse({ fullName, phone });
    if (!parsed.success) {
      setError(firstZodError(parsed.error));
      return;
    }
    setBusy(true);
    setError('');
    try {
      await saveProfile(parsed.data);
      toast('Profil diperbarui');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Profil gagal disimpan.');
    } finally {
      setBusy(false);
    }
  };

  const updatePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak sama.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await changePassword(password);
      setPassword('');
      setConfirmPassword('');
      toast('Kata sandi diperbarui');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Kata sandi gagal diperbarui.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-8 space-y-8">
      <form onSubmit={save} className="rounded-xl border border-ink/10 bg-cream-100 p-6">
        <h2 className="font-serif text-xl">Data Pribadi</h2>
        <p className="mt-1 text-xs text-ink-muted">Email akun: {user?.email}</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="profile-name" className={labelClass}>Nama Lengkap</label>
            <input id="profile-name" value={fullName} onChange={(event) => setFullName(event.target.value)} className={inputClass} required />
          </div>
          <div>
            <label htmlFor="profile-phone" className={labelClass}>Nomor WhatsApp</label>
            <input id="profile-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className={inputClass} placeholder="081288991234" required />
          </div>
        </div>
        {error && (
          <p role="alert" className="mt-4 flex gap-2 text-xs font-medium text-terracotta">
            <AlertCircle size={15} className="shrink-0" /> {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={`${btnSmPrimary} mt-6`}>
          <Check /> {busy ? 'Menyimpan...' : 'Simpan Profil'}
        </button>
      </form>

      <form onSubmit={updatePassword} className="rounded-xl border border-ink/10 p-6">
        <h2 className="flex items-center gap-2 font-serif text-xl">
          <KeyRound size={18} className="text-terracotta" /> Ganti Kata Sandi
        </h2>
        <input
          type="email"
          name="username"
          autoComplete="username"
          value={user?.email ?? ''}
          readOnly
          hidden
        />
        <div className="mt-5 grid max-w-xl gap-4 sm:grid-cols-2">
          <PasswordInput id="new-password" label="Kata Sandi Baru" value={password} onChange={setPassword} autoComplete="new-password" />
          <PasswordInput id="confirm-new-password" label="Konfirmasi Kata Sandi" value={confirmPassword} onChange={setConfirmPassword} autoComplete="new-password" />
        </div>
        <button type="submit" disabled={busy} className={`${btnSmPrimary} mt-6`}>
          <KeyRound /> Perbarui Kata Sandi
        </button>
      </form>
    </div>
  );
}

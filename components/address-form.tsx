'use client';

import { AlertCircle, Check, X } from 'lucide-react';
import { useState } from 'react';
import { saveAddress } from '@/app/actions/account';
import { useToast } from '@/components/toast-provider';
import { btnSmOutline, btnSmPrimary, inputClass, labelClass, textareaClass } from '@/lib/styles';
import type { Address } from '@/lib/types';
import { addressSchema, firstZodError } from '@/lib/validation';

type FormState = {
  label: string;
  recipient: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  postalCode: string;
  courierNote: string;
  isPrimary: boolean;
};

function initialState(address?: Address | null): FormState {
  return {
    label: address?.label ?? '',
    recipient: address?.recipient ?? '',
    phone: address?.phone ?? '',
    street: address?.street ?? '',
    city: address?.city ?? '',
    province: address?.province ?? '',
    postalCode: address?.postalCode ?? '',
    courierNote: address?.courierNote ?? '',
    isPrimary: address?.isPrimary ?? false,
  };
}

export function AddressForm({
  initial,
  onSaved,
  onCancel,
}: {
  initial?: Address | null;
  onSaved: () => void | Promise<void>;
  onCancel?: () => void;
}) {
  const toast = useToast();
  const [form, setForm] = useState<FormState>(() => initialState(initial));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = addressSchema.safeParse(form);
    if (!parsed.success) {
      setError(firstZodError(parsed.error));
      return;
    }

    setBusy(true);
    setError('');
    try {
      await saveAddress({ ...parsed.data, id: initial?.id });
      toast(initial ? 'Alamat diperbarui' : 'Alamat ditambahkan');
      await onSaved();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Alamat gagal disimpan.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-xl border border-terracotta/30 bg-cream-100 p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h3 className="font-serif text-xl">{initial ? 'Ubah Alamat' : 'Tambah Alamat Baru'}</h3>
        {onCancel && (
          <button type="button" onClick={onCancel} aria-label="Batal" className="grid size-10 place-items-center rounded-full hover:bg-cream-200">
            <X size={18} />
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="address-label" className={labelClass}>Label Alamat</label>
          <input id="address-label" value={form.label} onChange={(event) => update('label', event.target.value)} className={inputClass} placeholder="Rumah / Kantor" required />
        </div>
        <div>
          <label htmlFor="address-recipient" className={labelClass}>Nama Penerima</label>
          <input id="address-recipient" value={form.recipient} onChange={(event) => update('recipient', event.target.value)} className={inputClass} placeholder="Masukan Nama" required />
        </div>
        <div>
          <label htmlFor="address-phone" className={labelClass}>Nomor WhatsApp</label>
          <input id="address-phone" type="tel" value={form.phone} onChange={(event) => update('phone', event.target.value)} className={inputClass} placeholder="081234567890" required />
        </div>
        <div>
          <label htmlFor="address-postal" className={labelClass}>Kode Pos</label>
          <input id="address-postal" inputMode="numeric" value={form.postalCode} onChange={(event) => update('postalCode', event.target.value)} className={inputClass} placeholder="12730" required />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="address-street" className={labelClass}>Alamat Jalan</label>
          <input id="address-street" value={form.street} onChange={(event) => update('street', event.target.value)} className={inputClass} placeholder="Jl. Kemang Raya No. 24" required />
        </div>
        <div>
          <label htmlFor="address-city" className={labelClass}>Kota</label>
          <input id="address-city" value={form.city} onChange={(event) => update('city', event.target.value)} className={inputClass} placeholder="Jakarta Selatan" required />
        </div>
        <div>
          <label htmlFor="address-province" className={labelClass}>Provinsi</label>
          <input id="address-province" value={form.province} onChange={(event) => update('province', event.target.value)} className={inputClass} placeholder="DKI Jakarta" required />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="address-note" className={labelClass}>Catatan Kurir (opsional)</label>
          <textarea id="address-note" value={form.courierNote} onChange={(event) => update('courierNote', event.target.value)} rows={2} className={textareaClass} placeholder="Contoh: titip ke resepsionis" />
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm text-ink-soft">
        <input type="checkbox" checked={form.isPrimary} onChange={(event) => update('isPrimary', event.target.checked)} className="size-4 accent-terracotta" />
        Jadikan alamat utama
      </label>

      {error && (
        <p role="alert" className="mt-4 flex gap-2 text-xs font-medium text-terracotta">
          <AlertCircle size={15} className="shrink-0" /> {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className={btnSmPrimary}>
          <Check /> {busy ? 'Menyimpan...' : 'Simpan Alamat'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={btnSmOutline}>
            Batal
          </button>
        )}
      </div>
    </form>
  );
}

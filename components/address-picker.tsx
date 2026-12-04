'use client';

import { Check, MapPin, Plus } from 'lucide-react';
import Link from 'next/link';
import { labelClass } from '@/lib/styles';
import type { Address } from '@/lib/types';

export function addressLabel(address: Address) {
  return [address.street, address.city, address.province, address.postalCode].filter(Boolean).join(', ');
}

export function AddressPicker({
  addresses,
  value,
  onChange,
}: {
  addresses: Address[];
  value: string;
  onChange: (id: string) => void;
}) {
  if (addresses.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-terracotta/40 bg-terracotta/5 p-6 text-center">
        <MapPin size={28} className="mx-auto text-terracotta" />
        <p className="mt-3 font-serif text-lg">Belum ada alamat pengiriman</p>
        <p className="mt-1 text-xs text-ink-muted">Tambahkan alamat terlebih dahulu sebelum checkout.</p>
        <Link href="/akun/alamat?next=%2Fcheckout" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-terracotta hover:underline">
          <Plus size={15} /> Tambah Alamat
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className={labelClass}>Pilih Alamat</p>
      {addresses.map((address) => {
        const active = address.id === value;
        return (
          <label
            key={address.id}
            className={`flex cursor-pointer gap-3 rounded-lg border p-4 transition ${
              active ? 'border-terracotta bg-terracotta/5' : 'border-ink/15 hover:border-ink/40'
            }`}
          >
            <input
              type="radio"
              name="address"
              value={address.id}
              checked={active}
              onChange={() => onChange(address.id)}
              className="mt-0.5 size-4 accent-terracotta"
            />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{address.recipient}</span>
                <span className="rounded-full bg-cream-200 px-2 py-0.5 text-[11px] text-ink-soft">{address.label}</span>
                {address.isPrimary && (
                  <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] text-cream-50">Utama</span>
                )}
              </span>
              <span className="mt-1 block text-xs text-ink-muted">{address.phone}</span>
              <span className="mt-2 block text-sm leading-relaxed text-ink-soft">{addressLabel(address)}</span>
            </span>
            {active && <Check size={17} className="mt-0.5 shrink-0 text-terracotta" />}
          </label>
        );
      })}
      <Link
        href="/akun/alamat?next=%2Fcheckout"
        className="inline-flex items-center gap-2 pt-1 text-xs text-terracotta underline-offset-2 hover:underline"
      >
        <Plus size={14} /> Kelola alamat
      </Link>
    </div>
  );
}

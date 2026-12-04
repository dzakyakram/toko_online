'use client';

import { MapPin, Pencil, Star, Trash2 } from 'lucide-react';
import { btnSmOutline } from '@/lib/styles';
import type { Address } from '@/lib/types';
import { addressLabel } from '@/components/address-picker';

export function AddressCard({
  address,
  onEdit,
  onPrimary,
  onDelete,
}: {
  address: Address;
  onEdit: () => void;
  onPrimary: () => void;
  onDelete: () => void;
}) {
  return (
    <article className="rounded-xl border border-ink/10 bg-cream-100 p-5">
      <div className="flex flex-wrap items-start gap-3">
        <MapPin size={18} className="mt-0.5 shrink-0 text-terracotta" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-serif text-lg">{address.label}</h3>
            {address.isPrimary && (
              <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[11px] text-cream-50">
                <Star size={11} fill="currentColor" /> Utama
              </span>
            )}
          </div>
          <p className="mt-2 text-sm font-medium">{address.recipient}</p>
          <p className="text-xs text-ink-muted">{address.phone}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{addressLabel(address)}</p>
          {address.courierNote && (
            <p className="mt-2 text-xs italic text-ink-muted">Catatan: {address.courierNote}</p>
          )}
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2 border-t border-ink/10 pt-4">
        <button type="button" onClick={onEdit} className={btnSmOutline}>
          <Pencil /> Ubah
        </button>
        {!address.isPrimary && (
          <button type="button" onClick={onPrimary} className={btnSmOutline}>
            <Star /> Jadikan Utama
          </button>
        )}
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex min-h-10 items-center gap-2 rounded-full px-5 text-xs font-semibold text-terracotta transition hover:bg-terracotta/5"
        >
          <Trash2 size={15} /> Hapus
        </button>
      </div>
    </article>
  );
}

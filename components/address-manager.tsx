'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { deleteAddress, setPrimaryAddress } from '@/app/actions/account';
import { AddressCard } from '@/components/address-card';
import { AddressForm } from '@/components/address-form';
import { useToast } from '@/components/toast-provider';
import { btnSmOutline } from '@/lib/styles';
import type { Address } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';

export function AddressManager() {
  const toast = useToast();
  const { addresses, refreshAccount } = useAuth();
  const [editing, setEditing] = useState<Address | 'new' | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const saved = async () => {
    setEditing(null);
    await refreshAccount();
  };

  const makePrimary = async (address: Address) => {
    setBusyId(address.id);
    try {
      await setPrimaryAddress(address.id);
      await refreshAccount();
      toast('Alamat utama diperbarui');
    } catch (caught) {
      toast(caught instanceof Error ? caught.message : 'Gagal mengubah alamat utama');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (address: Address) => {
    if (!window.confirm(`Hapus alamat "${address.label}"?`)) return;
    setBusyId(address.id);
    try {
      await deleteAddress(address.id);
      await refreshAccount();
      toast('Alamat dihapus');
    } catch (caught) {
      toast(caught instanceof Error ? caught.message : 'Gagal menghapus alamat');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mt-8 space-y-6">
      {editing === 'new' ? (
        <AddressForm key="new" onSaved={saved} onCancel={() => setEditing(null)} />
      ) : editing ? (
        <AddressForm key={editing.id} initial={editing} onSaved={saved} onCancel={() => setEditing(null)} />
      ) : (
        <button type="button" onClick={() => setEditing('new')} className={btnSmOutline}>
          <Plus /> Tambah Alamat
        </button>
      )}

      {addresses.length === 0 && !editing ? (
        <div className="rounded-xl border border-dashed border-ink/20 px-6 py-12 text-center">
          <p className="font-serif text-xl">Belum ada alamat tersimpan</p>
          <p className="mt-2 text-sm text-ink-muted">Tambahkan minimal satu alamat untuk melanjutkan checkout.</p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {addresses.map((address) =>
            editing && editing !== 'new' && editing.id === address.id ? null : (
              <AddressCard
                key={address.id}
                address={address}
                onEdit={() => setEditing(address)}
                onPrimary={() => void makePrimary(address)}
                onDelete={() => void remove(address)}
              />
            ),
          )}
        </div>
      )}
      {busyId && <span className="sr-only" aria-live="polite">Memproses alamat</span>}
    </div>
  );
}

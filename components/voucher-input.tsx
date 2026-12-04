'use client';

import { Tag, X } from 'lucide-react';
import { useState } from 'react';
import { VOUCHERS, type VoucherCode } from '@/lib/constants';
import { btnOutline, inputClass } from '@/lib/styles';

export function VoucherInput({
  voucher,
  onApply,
  onRemove,
}: {
  voucher?: string;
  onApply: (code: VoucherCode) => void;
  onRemove: () => void;
}) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const apply = () => {
    const upper = code.trim().toUpperCase();
    if (!upper) {
      setError('Masukkan kode voucher terlebih dahulu.');
      return;
    }
    if (!(upper in VOUCHERS)) {
      setError('Kode voucher tidak dikenal. Coba KARSAFREESHIP.');
      return;
    }
    onApply(upper as VoucherCode);
    setCode('');
    setError('');
  };

  return (
    <div>
      {voucher ? (
        <div className="flex items-center justify-between rounded-full border border-terracotta/40 bg-terracotta/5 px-5 py-3">
          <span className="flex items-center gap-2 text-sm text-terracotta-dark">
            <Tag size={16} />
            <span>
              <strong>{voucher}</strong> · {VOUCHERS[voucher as VoucherCode]?.label}
            </span>
          </span>
          <button
            type="button"
            aria-label="Hapus voucher"
            onClick={onRemove}
            className="rounded-full p-1 text-terracotta hover:bg-terracotta/10"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            <input
              aria-label="Kode voucher"
              value={code}
              onChange={(event) => {
                setCode(event.target.value);
                setError('');
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  apply();
                }
              }}
              placeholder="Masukkan kode voucher"
              className={`${inputClass} !py-3.5`}
            />
            <button type="button" onClick={apply} className={`${btnOutline} w-full whitespace-nowrap !py-3.5`}>
              Terapkan Voucher
            </button>
          </div>
          {error && <p className="mt-2 text-xs text-terracotta">{error}</p>}
          <p className="mt-2 text-xs text-ink-muted">Coba kode demo: KARSAFREESHIP atau KARSA10</p>
        </>
      )}
    </div>
  );
}

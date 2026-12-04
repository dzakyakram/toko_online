import { formatRupiah } from '@/lib/format';
import type { Totals } from '@/lib/types';

function Row({
  label,
  value,
  hint,
  accent = false,
}: {
  label: string;
  value: string;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4">
      <dt className="text-ink-soft">
        {label}
        {hint && <span className="mt-0.5 block text-xs text-ink-muted">{hint}</span>}
      </dt>
      <dd className={`whitespace-nowrap text-right tabular-nums ${accent ? 'text-terracotta' : 'text-ink'}`}>
        {value}
      </dd>
    </div>
  );
}

export function OrderSummary({
  totals,
  courierName,
  showSavings = true,
}: {
  totals: Totals;
  courierName?: string;
  showSavings?: boolean;
}) {
  return (
    <div className="text-sm">
      <h3 className="mb-5 font-serif text-xl">Ringkasan Pesanan</h3>
      <dl className="space-y-3.5">
        <Row label="Subtotal" value={formatRupiah(totals.subtotal)} />
        {totals.discount > 0 && (
          <Row label="Diskon voucher" value={`-${formatRupiah(totals.discount)}`} accent />
        )}
        <Row
          label="Estimasi ongkir"
          hint={courierName}
          value={totals.shipping === 0 ? 'Gratis' : formatRupiah(totals.shipping)}
          accent={totals.shipping === 0}
        />
        <Row label="Kemasan ramah lingkungan" value={formatRupiah(totals.packaging)} />
        <Row label="PPN 11% (Termasuk)" value={formatRupiah(totals.taxIncluded)} />
      </dl>
      <div className="mt-5 flex items-end justify-between border-t border-ink/15 pt-5">
        <span className="font-medium">Total</span>
        <span className="font-serif text-2xl text-terracotta">{formatRupiah(totals.total)}</span>
      </div>
      {showSavings && totals.savings > 0 && (
        <p className="mt-3 rounded-md bg-terracotta/10 px-3 py-2 text-xs text-terracotta-dark">
          Kamu hemat {formatRupiah(totals.savings)} pada pesanan ini.
        </p>
      )}
    </div>
  );
}

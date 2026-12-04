import { Minus, Plus } from 'lucide-react';

export function QtyStepper({
  value,
  max,
  onChange,
  small = false,
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
  small?: boolean;
}) {
  const size = small ? 'size-9' : 'size-11';
  return (
    <div className={`inline-flex items-center rounded-full overflow-hidden border border-ink/20 ${small ? 'h-9' : 'h-11'}`}>
      <button
        type="button"
        aria-label="Kurangi jumlah"
        disabled={value <= 1}
        onClick={() => onChange(Math.max(1, value - 1))}
        className={`${size} grid place-items-center text-ink transition hover:bg-cream-200 disabled:opacity-30`}
      >
        <Minus size={14} />
      </button>
      <span aria-live="polite" className={`${small ? 'w-7 text-xs' : 'w-9 text-sm'} text-center tabular-nums`}>
        {value}
      </span>
      <button
        type="button"
        aria-label="Tambah jumlah"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={`${size} grid place-items-center text-ink transition hover:bg-cream-200 disabled:opacity-30`}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}

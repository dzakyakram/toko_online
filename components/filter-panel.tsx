'use client';

import { X } from 'lucide-react';
import { CATEGORIES, COLORS, SIZES } from '@/lib/constants';
import { formatRupiah } from '@/lib/format';
import { btnPrimary } from '@/lib/styles';
import { getCategoryCounts, products } from '@/data/products';

export type CatalogFilters = {
  q: string;
  kategori: string[];
  ukuran: string[];
  warna: string[];
  min: string;
  max: string;
  stok: boolean;
};

function toggleValue(values: string[], value: string): string[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

const categoryCounts = getCategoryCounts();
const sizeCounts = SIZES.reduce<Record<string, number>>((counts, size) => {
  counts[size] = products.filter((product) =>
    product.variants.some((variant) => variant.sizes.some((entry) => entry.size === size)),
  ).length;
  return counts;
}, {});
const colorCounts = COLORS.reduce<Record<string, number>>((counts, color) => {
  counts[color.name] = products.filter((product) =>
    product.variants.some((variant) => variant.color === color.name),
  ).length;
  return counts;
}, {});

export function FilterPanel({
  filters,
  setFilters,
  onApply,
  onReset,
  onClose,
}: {
  filters: CatalogFilters;
  setFilters: (filters: CatalogFilters) => void;
  onApply: () => void;
  onReset: () => void;
  onClose?: () => void;
}) {
  return (
    <div className="rounded-lg border border-ink/10 bg-cream-50 p-5">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-serif text-xl">Filter</h2>
        {onClose && (
          <button type="button" aria-label="Tutup filter" onClick={onClose} className="p-1 text-ink-soft">
            <X size={20} />
          </button>
        )}
      </div>

      <fieldset className="border-b border-ink/10 pb-6">
        <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
          Kategori
        </legend>
        <div className="space-y-2.5">
          {CATEGORIES.map((category) => (
            <label key={category.id} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={filters.kategori.includes(category.id)}
                onChange={() => setFilters({ ...filters, kategori: toggleValue(filters.kategori, category.id) })}
                className="size-4 accent-terracotta"
              />
              <span className="flex-1">{category.name}</span>
              <span className="text-xs text-ink-muted">({categoryCounts[category.id]})</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="border-b border-ink/10 py-6">
        <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">Ukuran</legend>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((size) => (
            <label
              key={size}
              className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-medium transition ${
                filters.ukuran.includes(size)
                  ? 'border-terracotta bg-terracotta text-white'
                  : 'border-ink/20 hover:border-terracotta'
              }`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={filters.ukuran.includes(size)}
                onChange={() => setFilters({ ...filters, ukuran: toggleValue(filters.ukuran, size) })}
              />
              {size} <span className="opacity-70">({sizeCounts[size]})</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="border-b border-ink/10 py-6">
        <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">Warna</legend>
        <div className="space-y-2.5">
          {COLORS.filter((color) => colorCounts[color.name] > 0).map((color) => (
            <label key={color.name} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={filters.warna.includes(color.name)}
                onChange={() => setFilters({ ...filters, warna: toggleValue(filters.warna, color.name) })}
                className="size-4 accent-terracotta"
              />
              <span className="size-3.5 rounded-full border border-ink/10" style={{ backgroundColor: color.hex }} />
              <span className="flex-1">{color.name}</span>
              <span className="text-xs text-ink-muted">({colorCounts[color.name]})</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="border-b border-ink/10 py-6">
        <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
          Rentang Harga
        </legend>
        <div className="flex items-center gap-2">
          <input
            aria-label="Harga minimum"
            type="number"
            min={0}
            inputMode="numeric"
            placeholder={String(Math.min(...products.map((product) => product.price)))}
            value={filters.min}
            onChange={(event) => setFilters({ ...filters, min: event.target.value })}
            className="w-full rounded-full border border-ink/20 bg-white px-4 py-2.5 text-xs outline-none focus:border-terracotta"
          />
          <span className="text-ink-muted">–</span>
          <input
            aria-label="Harga maksimum"
            type="number"
            min={0}
            inputMode="numeric"
            placeholder={String(Math.max(...products.map((product) => product.price)))}
            value={filters.max}
            onChange={(event) => setFilters({ ...filters, max: event.target.value })}
            className="w-full rounded-full border border-ink/20 bg-white px-4 py-2.5 text-xs outline-none focus:border-terracotta"
          />
        </div>
        <p className="mt-2 text-xs text-ink-muted">
          {formatRupiah(0)} – {formatRupiah(700000)}
        </p>
      </fieldset>

      <fieldset className="py-6">
        <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
          Ketersediaan
        </legend>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          <input
            type="checkbox"
            checked={filters.stok}
            onChange={(event) => setFilters({ ...filters, stok: event.target.checked })}
            className="size-4 accent-terracotta"
          />
          Hanya yang tersedia
        </label>
      </fieldset>

      <div className="flex flex-col gap-2">
        <button type="button" onClick={onApply} className={`${btnPrimary} w-full`}>
          Terapkan Filter
        </button>
        <button
          type="button"
          onClick={onReset}
          className="w-full rounded-full border border-ink/20 py-2.5 text-sm text-ink-soft hover:border-ink"
        >
          Reset Semua
        </button>
      </div>
    </div>
  );
}

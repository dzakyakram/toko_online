'use client';

import { SplitHeading } from '@/components/split-heading';

import { ArrowLeft, ArrowRight, ChevronDown, Heart, ShoppingBag, Trash2, Truck } from 'lucide-react';
import Image from '@/components/safe-image';
import Link from 'next/link';
import { useState } from 'react';
import { Breadcrumb } from '@/components/breadcrumb';
import { OrderSummary } from '@/components/order-summary';
import { QtyStepper } from '@/components/qty-stepper';
import { Stepper } from '@/components/stepper';
import { useToast } from '@/components/toast-provider';
import { VoucherInput } from '@/components/voucher-input';
import { products } from '@/data/products';
import { CATEGORY_LABELS, type VoucherCode } from '@/lib/constants';
import { formatRupiah } from '@/lib/format';
import { useAuth } from '@/hooks/use-auth';
import { calculateTotals, countCartQuantity, DEFAULT_COURIER_ID, FREE_SHIPPING_THRESHOLD, getProduct } from '@/lib/pricing';
import { btnOutline, btnPrimary, containerClass, textareaClass } from '@/lib/styles';
import { cartItemKey, useCartStore } from '@/store/cart';
import { useWishlistStore } from '@/store/wishlist';
import { useHydrated } from '@/hooks/use-hydrated';

export function CartView() {
  const hydrated = useHydrated();
  const toast = useToast();
  const { user, loading: authLoading } = useAuth();
  const { items, voucher, note, updateQty, removeItem, setVoucher, setNote } = useCartStore();
  const addWishlist = useWishlistStore((state) => state.toggle);
  const [noteOpen, setNoteOpen] = useState(false);

  if (!hydrated) {
    return <div className={`${containerClass} py-16 text-sm text-ink-muted`}>Memuat keranjang...</div>;
  }

  const totals = calculateTotals({ items, products, courierId: DEFAULT_COURIER_ID, voucher });
  const freeShipping = voucher === 'KARSAFREESHIP';
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - totals.subtotal);
  const progress = freeShipping ? 100 : Math.min(100, (totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className={containerClass}>
      <div className="py-10">
        <Breadcrumb items={[{ label: 'Keranjang Belanja' }]} />
      </div>

      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <SplitHeading as="h1" className="font-serif text-3xl sm:text-4xl">Keranjang Belanja</SplitHeading>
          <p className="mt-2 text-sm text-ink-muted">{countCartQuantity(items)} item dalam keranjangmu</p>
        </div>
        <div className="w-full max-w-xl">
          <Stepper active={1} />
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-ink/20 text-center">
          <div className="grid size-20 place-items-center rounded-full bg-cream-200 text-terracotta">
            <ShoppingBag size={34} strokeWidth={1.5} />
          </div>
          <h2 className="mt-6 font-serif text-2xl">Keranjangmu masih kosong</h2>
          <p className="mt-2 max-w-sm text-sm text-ink-muted">
            Mulai dari koleksi yang dijahit lokal dan temukan potongan yang pas untukmu.
          </p>
          <Link href="/katalog" className={`${btnPrimary} mt-6`}>
            Kembali Jelajahi Katalog <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0">
            {/* Progres gratis ongkir */}
            <div className="mb-8 rounded-lg border border-terracotta/25 bg-terracotta/5 p-5">
              <p className="flex items-center gap-2 text-sm font-medium text-terracotta-dark">
                <Truck size={18} />
                {freeShipping
                  ? 'Gratis ongkir aktif — kamu hemat Rp 22.000!'
                  : `Tambah ${formatRupiah(remaining)} lagi untuk gratis ongkir`}
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-cream-300">
                <div
                  className="h-full rounded-full bg-terracotta transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                {freeShipping
                  ? 'Voucher KARSAFREESHIP sudah diterapkan.'
                  : `Ambang batas ${formatRupiah(FREE_SHIPPING_THRESHOLD)} · atau pakai kode KARSAFREESHIP.`}
              </p>
            </div>

            {/* Item */}
            <div className="divide-y divide-ink/10 border-y border-ink/10">
              {items.map((item) => {
                const product = getProduct(item.productId, products);
                if (!product) return null;
                const key = cartItemKey(item);
                const stock =
                  product.variants
                    .find((variant) => variant.color === item.color)
                    ?.sizes.find((entry) => entry.size === item.size)?.stock ?? 10;
                return (
                  <article key={key} className="flex gap-4 py-6">
                    <Link href={`/produk/${product.slug}`} className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden bg-cream-200 sm:w-28">
                      <Image src={product.images[0]} alt={product.name} fill sizes="112px" className="object-cover" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs uppercase tracking-[0.15em] text-terracotta">
                        {CATEGORY_LABELS[product.category]}
                      </p>
                      <Link href={`/produk/${product.slug}`} className="mt-1 block font-serif text-lg hover:text-terracotta">
                        {product.name}
                      </Link>
                      <p className="mt-1 text-xs text-ink-muted">
                        {item.color} · {item.size} · {product.sku}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <QtyStepper
                          small
                          value={item.qty}
                          max={stock}
                          onChange={(value) => updateQty(key, value)}
                        />
                        <span className="text-xs text-ink-muted">Stok {stock}</span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-4 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            addWishlist(product.id);
                            removeItem(key);
                            toast(`${product.name} dipindah ke wishlist`);
                          }}
                          className="inline-flex items-center gap-1.5 text-ink-soft hover:text-terracotta"
                        >
                          <Heart size={14} /> Pindah ke Wishlist
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            removeItem(key);
                            toast('Item dihapus dari keranjang');
                          }}
                          className="inline-flex items-center gap-1.5 text-ink-soft hover:text-terracotta"
                        >
                          <Trash2 size={14} /> Hapus
                        </button>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-serif text-base">{formatRupiah(product.price * item.qty)}</p>
                      <p className="mt-1 text-xs text-ink-muted">{formatRupiah(product.price)} / pcs</p>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Voucher & catatan */}
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div>
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-ink-soft">Kupon</h2>
                <VoucherInput
                  voucher={voucher}
                  onApply={(code: VoucherCode) => {
                    setVoucher(code);
                    toast(`Voucher ${code} berhasil diterapkan`);
                  }}
                  onRemove={() => {
                    setVoucher(undefined);
                    toast('Voucher dihapus');
                  }}
                />
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => setNoteOpen((open) => !open)}
                  className="flex w-full items-center justify-between text-xs font-semibold uppercase tracking-[0.15em] text-ink-soft"
                  aria-expanded={noteOpen}
                >
                  Tambah Catatan Pesanan
                  <ChevronDown size={16} className={`transition ${noteOpen ? 'rotate-180' : ''}`} />
                </button>
                {noteOpen && (
                  <textarea
                    aria-label="Catatan pesanan"
                    value={note ?? ''}
                    onChange={(event) => setNote(event.target.value)}
                    rows={3}
                    placeholder="Contoh: tolong lipat dengan rapi, hadiah untuk seseorang..."
                    className={`${textareaClass} mt-3`}
                  />
                )}
              </div>
            </div>
            <Link href="/katalog" className="mt-8 inline-flex items-center gap-2 text-sm text-ink-soft hover:text-terracotta">
              <ArrowLeft size={16} /> Kembali Jelajahi Katalog
            </Link>
          </div>

          {/* Ringkasan */}
          <aside className="min-w-0 lg:sticky lg:top-28 lg:h-fit">
            <div className="rounded-lg border border-ink/10 bg-cream-100 p-6">
              <OrderSummary totals={totals} courierName="Reguler" />
              <Link
                href={!user && !authLoading ? '/masuk?next=%2Fcheckout' : '/checkout'}
                aria-disabled={authLoading}
                className={`${btnPrimary} mt-6 w-full ${authLoading ? 'pointer-events-none opacity-50' : ''}`}
              >
                Lanjut ke Checkout <ArrowRight size={16} />
              </Link>
              <p className="mt-3 text-center text-xs text-ink-muted">
                Total sudah termasuk PPN. Belum ada pembayaran nyata.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

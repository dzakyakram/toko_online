'use client';

import { SplitHeading } from '@/components/split-heading';

import { Heart, ShoppingBag } from 'lucide-react';
import Image from '@/components/safe-image';
import Link from 'next/link';
import { Breadcrumb } from '@/components/breadcrumb';
import { useToast } from '@/components/toast-provider';
import { products } from '@/data/products';
import { formatRupiah } from '@/lib/format';
import { btnPrimary, btnSmOutline, btnSmPrimary, containerClass } from '@/lib/styles';
import { useCartStore } from '@/store/cart';
import { useWishlistStore } from '@/store/wishlist';
import { useHydrated } from '@/hooks/use-hydrated';

export function WishlistView() {
  const hydrated = useHydrated();
  const toast = useToast();
  const productIds = useWishlistStore((state) => state.productIds);
  const remove = useWishlistStore((state) => state.remove);
  const addItem = useCartStore((state) => state.addItem);

  if (!hydrated) {
    return <div className={`${containerClass} py-16 text-sm text-ink-muted`}>Memuat wishlist...</div>;
  }

  const saved = products.filter((product) => productIds.includes(product.id));

  return (
    <div className={containerClass}>
      <div className="py-10">
        <Breadcrumb items={[{ label: 'Wishlist' }]} />
      </div>
      <SplitHeading as="h1" className="font-serif text-3xl sm:text-4xl">Wishlist Saya</SplitHeading>
      <p className="mt-2 text-sm text-ink-muted">{saved.length} busana tersimpan</p>

      {saved.length === 0 ? (
        <div className="mt-10 flex min-h-[360px] flex-col items-center justify-center rounded-xl border border-dashed border-ink/20 text-center">
          <Heart size={36} strokeWidth={1.5} className="text-terracotta" />
          <h2 className="mt-5 font-serif text-2xl">Belum ada yang disimpan</h2>
          <p className="mt-2 text-sm text-ink-muted">Tekan ikon hati pada produk favoritmu.</p>
          <Link href="/katalog" className={`${btnPrimary} mt-6`}>Jelajahi Katalog</Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {saved.map((product) => {
            const variant = product.variants[0];
            const size = variant.sizes.find((entry) => entry.stock > 0);
            return (
              <article key={product.id}>
                <div className="relative aspect-[4/5] overflow-hidden bg-cream-200">
                  <Image src={product.images[0]} alt={product.name} fill sizes="280px" className="object-cover" />
                </div>
                <Link href={`/produk/${product.slug}`} className="mt-3 block font-serif text-lg hover:text-terracotta">
                  {product.name}
                </Link>
                <p className="text-sm text-ink-soft">{formatRupiah(product.price)}</p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    disabled={!size}
                    onClick={() => {
                      if (!size) return;
                      addItem({ productId: product.id, color: variant.color, size: size.size, qty: 1 });
                      toast('Ditambahkan ke keranjang');
                    }}
                    className={`${btnSmPrimary} flex-1`}
                  >
                    <ShoppingBag /> Tambah ke Keranjang
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(product.id)}
                    className={btnSmOutline}
                  >
                    Hapus
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

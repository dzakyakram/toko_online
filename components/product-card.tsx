'use client';

import { Heart, Star } from 'lucide-react';
import { motion } from 'motion/react';
import Image from '@/components/safe-image';
import Link from 'next/link';
import { useHydrated } from '@/hooks/use-hydrated';
import { formatRupiah } from '@/lib/format';
import { CATEGORY_LABELS } from '@/lib/constants';
import type { Product } from '@/lib/types';
import { useWishlistStore } from '@/store/wishlist';

export function ProductCard({
  product,
  view = 'grid',
  index = 0,
}: {
  product: Product;
  view?: 'grid' | 'list';
  index?: number;
}) {
  const enter = {
    initial: { opacity: 0, y: 32 },
    whileInView: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, delay: (index % 4) * 0.08, ease: [0.22, 1, 0.36, 1] as const },
    },
    viewport: { once: true, margin: '0px 0px -50px 0px' },
  };
  const hydrated = useHydrated();
  const productIds = useWishlistStore((state) => state.productIds);
  const toggle = useWishlistStore((state) => state.toggle);
  const wished = hydrated && productIds.includes(product.id);
  const totalStock = product.variants.reduce(
    (sum, variant) => sum + variant.sizes.reduce((inner, size) => inner + size.stock, 0),
    0,
  );

  const wishlistButton = (
    <button
      type="button"
      aria-label={wished ? `Hapus ${product.name} dari wishlist` : `Simpan ${product.name} ke wishlist`}
      aria-pressed={wished}
      onClick={() => toggle(product.id)}
      className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-cream-50/90 text-ink shadow-sm transition hover:text-terracotta"
    >
      <Heart size={17} fill={wished ? 'currentColor' : 'none'} className={wished ? 'text-terracotta' : ''} />
    </button>
  );

  if (view === 'list') {
    return (
      <motion.article {...enter} className="flex flex-col border-b border-ink/10 pb-6 sm:flex-row sm:gap-2">
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-cream-200 sm:w-64">
          <Image src={product.images[0]} alt={product.name} fill sizes="256px" className="object-cover" />
          {wishlistButton}
        </div>
        <div className="flex flex-1 flex-col justify-between gap-4 py-5 sm:px-6">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-terracotta">
              {CATEGORY_LABELS[product.category]}
            </p>
            <Link href={`/produk/${product.slug}`} className="mt-2 block font-serif text-2xl hover:text-terracotta">
              {product.name}
            </Link>
            <p className="mt-2 text-sm text-ink-soft">{product.description}</p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
              <span className="flex items-center gap-1">
                <Star size={13} className="fill-terracotta text-terracotta" /> {product.rating} ({product.reviewCount} ulasan)
              </span>
              <span>{product.material}</span>
              <span>{totalStock > 0 ? `${totalStock} tersedia` : 'Habis'}</span>
            </div>
          </div>
          <div>
            <p className="font-serif text-xl">{formatRupiah(product.price)}</p>
            {product.compareAtPrice && (
              <p className="text-xs text-ink-muted line-through">{formatRupiah(product.compareAtPrice)}</p>
            )}
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      {...enter}
      whileHover={{ y: -6, transition: { duration: 0.3, ease: 'easeOut' } }}
      className="group flex h-full flex-col"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-cream-200">
        <Link href={`/produk/${product.slug}`} aria-label={`Lihat ${product.name}`}>
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        {wishlistButton}
        {product.labels[0] && (
          <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-xs tracking-wide text-cream-50">
            {product.labels[0]}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <p className="text-xs uppercase tracking-[0.18em] text-terracotta">
          {CATEGORY_LABELS[product.category]}
        </p>
        <Link href={`/produk/${product.slug}`} className="mt-1.5 block font-serif text-lg leading-snug hover:text-terracotta">
          {product.name}
        </Link>
        <div className="mt-2 flex items-center gap-1 text-xs text-ink-muted">
          <Star size={12} className="fill-terracotta text-terracotta" />
          <span>{product.rating}</span>
          <span>({product.reviewCount})</span>
          <span className="mx-1">·</span>
          <span>{product.material}</span>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          {product.variants.slice(0, 4).map((variant) => (
            <span
              key={variant.color}
              title={variant.color}
              className="size-3.5 rounded-full border border-ink/10"
              style={{ backgroundColor: variant.hex }}
            />
          ))}
          {product.variants.length > 4 && (
            <span className="text-xs text-ink-muted">+{product.variants.length - 4}</span>
          )}
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <p className="font-serif text-base sm:text-lg">{formatRupiah(product.price)}</p>
            {product.compareAtPrice && (
              <p className="text-xs text-ink-muted line-through">{formatRupiah(product.compareAtPrice)}</p>
            )}
          </div>
          {totalStock === 0 ? (
            <span className="text-xs text-terracotta">Habis</span>
          ) : (
            totalStock < 12 && <span className="text-xs text-terracotta">Sisa {totalStock}</span>
          )}
        </div>
      </div>
    </motion.article>
  );
}

'use client';

import { SplitHeading } from '@/components/split-heading';

import { ArrowRight, Check, Heart, Ruler, Search, ShoppingBag, Star } from 'lucide-react';
import Image from '@/components/safe-image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Breadcrumb } from '@/components/breadcrumb';
import { Guarantees } from '@/components/guarantees';
import { Modal } from '@/components/modal';
import { QtyStepper } from '@/components/qty-stepper';
import { useToast } from '@/components/toast-provider';
import { products } from '@/data/products';
import { CATEGORY_LABELS } from '@/lib/constants';
import { formatRupiah } from '@/lib/format';
import { btnOutline, btnPrimary, btnSmOutline, containerClass } from '@/lib/styles';
import { useAuth } from '@/hooks/use-auth';
import type { Product } from '@/lib/types';
import { useCartStore } from '@/store/cart';
import { useWishlistStore } from '@/store/wishlist';

const TABS = ['Karakter & Esensi Siluet', 'Detail Ukuran & Dimensi', 'Ulasan Terverifikasi'];

const reviews = [
  { name: 'Nadia P.', date: '12 November 2026', text: 'Bahannya adem dan jahitannya rapi. Ukuran sesuai grafik, pengiriman cepat.' },
  { name: 'Rizky A.', date: '3 November 2026', text: 'Potongannya jatuh bagus, warnanya sesuai foto. Sudah cuci tiga kali tidak menyusut.' },
  { name: 'Maya S.', date: '21 Oktober 2026', text: 'Kualitas sesuai harga. Kemasan juga ramah lingkungan, nilai plus.' },
];

export function ProductDetail({ product, related }: { product: Product; related: Product[] }) {
  const router = useRouter();
  const toast = useToast();
  const { user } = useAuth();
  const addItem = useCartStore((state) => state.addItem);
  const productIds = useWishlistStore((state) => state.productIds);
  const toggleWishlist = useWishlistStore((state) => state.toggle);
  const wished = productIds.includes(product.id);

  const [color, setColor] = useState<string | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [error, setError] = useState('');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  const selectedVariant = product.variants.find((variant) => variant.color === color);
  const selectedSizeStock =
    selectedVariant?.sizes.find((entry) => entry.size === size)?.stock ?? 0;
  const maxQty =
    selectedSizeStock > 0
      ? selectedSizeStock
      : Math.max(1, ...product.variants.flatMap((variant) => variant.sizes.map((entry) => entry.stock)));
  const totalStock = product.variants.reduce(
    (sum, variant) => sum + variant.sizes.reduce((inner, entry) => inner + entry.stock, 0),
    0,
  );
  const discount = product.compareAtPrice
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : 0;

  const validate = () => {
    if (!color) {
      setError('Silakan pilih warna terlebih dahulu.');
      return false;
    }
    if (!size) {
      setError('Silakan pilih ukuran terlebih dahulu.');
      return false;
    }
    if (selectedSizeStock <= 0) {
      setError('Ukuran yang dipilih tidak tersedia.');
      return false;
    }
    setError('');
    return true;
  };

  const handleAdd = (buyNow = false) => {
    if (!validate() || !color || !size) return;
    addItem({ productId: product.id, color, size, qty });
    toast(`${product.name} ditambahkan ke keranjang`);
    if (buyNow) {
      router.push(user ? '/checkout' : '/masuk?next=%2Fcheckout');
    }
  };

  const quickAdd = (item: Product) => {
    const variant = item.variants[0];
    const available = variant.sizes.find((entry) => entry.stock > 0);
    if (!available) return;
    addItem({ productId: item.id, color: variant.color, size: available.size, qty: 1 });
    toast(`${item.name} ditambahkan ke keranjang`);
  };

  return (
    <div className={containerClass}>
      <div className="py-10">
        <Breadcrumb
          items={[
            { label: 'Katalog', href: '/katalog' },
            { label: CATEGORY_LABELS[product.category], href: `/katalog?kategori=${product.category}` },
            { label: product.name },
          ]}
        />
      </div>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Galeri */}
        <div>
          <div className="relative aspect-[4/5] overflow-hidden bg-cream-200">
            <Image
              src={product.images[imageIndex]}
              alt={`${product.name} tampilan ${imageIndex + 1}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute left-4 top-4 flex flex-col gap-2">
              <span className="rounded-full bg-cream-50/90 px-3 py-1 text-xs uppercase tracking-[0.14em]">
                {product.material}
              </span>
              <span className="rounded-full bg-ink px-3 py-1 text-xs uppercase tracking-[0.14em] text-cream-50">
                {product.series}
              </span>
            </div>
            <div className="absolute bottom-4 right-4 flex gap-2">
              <button
                type="button"
                onClick={() => setDetailOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-cream-50/90 px-4 py-2 text-xs hover:bg-white"
              >
                Detail Busana
              </button>
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-cream-50/90 px-4 py-2 text-xs hover:bg-white"
              >
                <Search size={14} /> Perbesar
              </button>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-3 sm:flex">
            {product.images.map((image, index) => (
              <button
                key={image}
                type="button"
                aria-label={`Lihat gambar ${index + 1}`}
                aria-pressed={imageIndex === index}
                onClick={() => setImageIndex(index)}
                className={`relative aspect-square w-full overflow-hidden bg-cream-200 sm:w-24 ${
                  imageIndex === index ? 'ring-2 ring-terracotta ring-offset-2' : ''
                }`}
              >
                <Image src={image} alt="" fill sizes="96px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Informasi */}
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-terracotta">
            {CATEGORY_LABELS[product.category]}
          </p>
          <SplitHeading as="h1" className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">{product.name}</SplitHeading>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
            <span>SKU {product.sku}</span>
            <span className="flex items-center gap-1 text-ink-soft">
              <Star size={13} className="fill-terracotta text-terracotta" /> {product.rating} · {product.reviewCount} ulasan
            </span>
            <span>{product.sold} terjual</span>
          </div>
          <p className={`mt-3 text-xs ${totalStock > 0 ? 'text-terracotta' : 'text-ink-muted'}`}>
            {totalStock > 0 ? `Stok tersedia · ${totalStock} potong` : 'Stok habis'}
          </p>

          <div className="mt-7 border-y border-ink/10 py-6">
            <div className="flex flex-wrap items-end gap-3">
              <span className="font-serif text-3xl text-terracotta">{formatRupiah(product.price)}</span>
              {product.compareAtPrice && (
                <span className="pb-1 text-sm text-ink-muted line-through">
                  {formatRupiah(product.compareAtPrice)}
                </span>
              )}
              {discount > 0 && (
                <span className="mb-1 rounded-full bg-terracotta/10 px-3 py-1 text-xs font-medium text-terracotta">
                  Hemat {discount}%
                </span>
              )}
            </div>
            <p className="mt-2 text-xs text-ink-muted">
              Atau 3x {formatRupiah(product.price / 3)} tanpa bunga (simulasi)
            </p>
          </div>

          {/* Warna */}
          <div className="mt-7">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-ink-soft">
                Warna {color && <span className="normal-case tracking-normal text-terracotta">· {color}</span>}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {product.variants.map((variant, index) => (
                <button
                  key={variant.color}
                  type="button"
                  aria-label={`Pilih warna ${variant.color}`}
                  aria-pressed={color === variant.color}
                  onClick={() => {
                    setColor(variant.color);
                    setImageIndex(index % product.images.length);
                    setQty(1);
                    setError('');
                  }}
                  className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs transition ${
                    color === variant.color ? 'border-terracotta bg-terracotta/5' : 'border-ink/20 hover:border-terracotta'
                  }`}
                >
                  <span
                    className="size-4 rounded-full border border-ink/10"
                    style={{ backgroundColor: variant.hex }}
                  />
                  {variant.color}
                </button>
              ))}
            </div>
          </div>

          {/* Ukuran */}
          <div className="mt-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-ink-soft">Ukuran</p>
              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs text-terracotta underline-offset-2 hover:underline"
              >
                <Ruler size={14} /> Panduan Ukuran
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {['S', 'M', 'L', 'XL'].map((option) => {
                const stock = product.variants
                  .find((variant) => variant.color === color)
                  ?.sizes.find((entry) => entry.size === option)?.stock;
                const disabled = !color || !stock;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={disabled}
                    aria-label={`Ukuran ${option}${disabled ? ' habis' : ''}`}
                    aria-pressed={size === option}
                    onClick={() => {
                      setSize(option);
                      setQty(1);
                      setError('');
                    }}
                    className={`size-11 rounded-full border text-sm transition ${
                      size === option
                        ? 'border-terracotta bg-terracotta text-white'
                        : disabled
                          ? 'cursor-not-allowed border-ink/10 text-ink-muted/40 line-through'
                          : 'border-ink/20 hover:border-terracotta'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-ink-muted">
              Model tinggi 175 cm menggunakan ukuran M. Pilih warna dulu untuk melihat ukuran yang tersedia.
            </p>
          </div>

          {/* Jumlah & aksi */}
          <div className="mt-8">
            <div className="flex items-center gap-4">
              <QtyStepper value={qty} max={selectedSizeStock > 0 ? selectedSizeStock : 10} onChange={setQty} />
              <span className="text-xs text-ink-muted">
                {selectedSizeStock > 0 ? `${selectedSizeStock} tersedia untuk kombinasi ini` : 'Maksimal 10'}
              </span>
            </div>
            {error && <p role="alert" className="mt-3 text-xs font-medium text-terracotta">{error}</p>}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={() => handleAdd()} className={`${btnOutline} flex-1`}>
                <ShoppingBag size={16} /> Tambah ke Keranjang
              </button>
              <button type="button" onClick={() => handleAdd(true)} className={`${btnPrimary} flex-1`}>
                Beli Sekarang <ArrowRight size={16} />
              </button>
              <button
                type="button"
                aria-label={wished ? 'Hapus dari wishlist' : 'Tambah ke wishlist'}
                onClick={() => toggleWishlist(product.id)}
                className={`grid size-12 shrink-0 place-items-center rounded-full border transition sm:size-[50px] ${
                  wished ? 'border-terracotta text-terracotta' : 'border-ink/20 text-ink-soft hover:border-terracotta'
                }`}
              >
                <Heart size={19} fill={wished ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          <div className="mt-9">
            <Guarantees />
          </div>
        </div>
      </div>

      {/* Tab */}
      <section className="mt-20">
        <div className="flex gap-1 overflow-x-auto border-b border-ink/15">
          {TABS.map((tab, index) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(index)}
              className={`whitespace-nowrap px-4 py-3 text-xs transition sm:text-sm ${
                activeTab === index
                  ? 'border-b-2 border-terracotta font-medium text-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="py-8">
          {activeTab === 0 && (
            <div className="grid gap-8 sm:grid-cols-2">
              <div>
                <h3 className="font-serif text-2xl">Karakter & Esensi Siluet</h3>
                <p className="mt-4 text-sm leading-relaxed text-ink-soft">{product.description}</p>
                <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                  Dipotong dengan pola yang diuji berulang kali agar jatuhnya tetap rapi saat duduk,
                  berjalan, atau bekerja. Serat alami memberi tekstur yang hidup dan lebih nyaman
                  digunakan dari tahun ke tahun.
                </p>
              </div>
              <div className="rounded-lg bg-cream-100 p-6">
                <ul className="space-y-3 text-sm">
                  {[
                    `Bahan utama: ${product.material}`,
                    `Seri: ${product.series}`,
                    'Jahitan tangan dengan finishing rapi',
                    'Diproduksi dalam jumlah kecil',
                    'Perawatan: cuci dingin, jemur teduh',
                  ].map((point) => (
                    <li key={point} className="flex gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-terracotta" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          {activeTab === 1 && (
            <div>
              <h3 className="font-serif text-2xl">Detail Ukuran & Dimensi</h3>
              <p className="mt-3 text-sm text-ink-soft">
                Ukuran dalam sentimeter. Toleransi jahitan ±1 cm.
              </p>
              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[520px] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-ink/20 text-left text-xs uppercase tracking-wider text-ink-muted">
                      <th className="py-3 pr-4">Ukuran</th>
                      <th className="py-3 pr-4">Lebar Dada</th>
                      <th className="py-3 pr-4">Lebar Pinggang</th>
                      <th className="py-3 pr-4">Panjang</th>
                      <th className="py-3">Cocok Untuk</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['S', '52', '44', '68', 'BB 50–58 kg'],
                      ['M', '55', '47', '70', 'BB 58–66 kg'],
                      ['L', '58', '50', '72', 'BB 66–74 kg'],
                      ['XL', '61', '53', '74', 'BB 74–82 kg'],
                    ].map((row) => (
                      <tr key={row[0]} className="border-b border-ink/10">
                        {row.map((cell, index) => (
                          <td key={index} className={`py-3 pr-4 ${index === 0 ? 'font-medium' : 'text-ink-soft'}`}>
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {activeTab === 2 && (
            <div>
              <div className="flex flex-wrap items-center gap-4">
                <h3 className="font-serif text-2xl">Ulasan Terverifikasi</h3>
                <span className="flex items-center gap-1 text-sm">
                  <Star size={16} className="fill-terracotta text-terracotta" /> {product.rating} dari {product.reviewCount} ulasan
                </span>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {reviews.map((review) => (
                  <div key={review.name} className="rounded-lg border border-ink/10 p-5">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }, (_, index) => (
                        <Star key={index} size={13} className="fill-terracotta text-terracotta" />
                      ))}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-ink-soft">&ldquo;{review.text}&rdquo;</p>
                    <p className="mt-4 text-xs font-medium">{review.name}</p>
                    <p className="text-xs text-ink-muted">{review.date} · Pembelian terverifikasi</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Padukan Dengan */}
      {related.length > 0 && (
        <section className="mb-20 border-t border-ink/10 pt-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-xs uppercase tracking-[0.2em] text-terracotta">Padukan Dengan</p>
              <h2 className="font-serif text-2xl">Lengkapi tampilanmu</h2>
            </div>
            <Link href="/katalog" className="text-xs text-ink-soft underline-offset-4 hover:text-terracotta hover:underline">
              Lihat semua
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-3">
            {related.map((item) => (
              <div key={item.id} className="w-[190px] shrink-0 sm:w-[220px]">
                <div className="relative aspect-[4/5] overflow-hidden bg-cream-200">
                  <Image src={item.images[0]} alt={item.name} fill sizes="220px" className="object-cover" />
                </div>
                <p className="mt-3 line-clamp-2 font-serif text-sm">{item.name}</p>
                <p className="text-xs text-ink-soft">{formatRupiah(item.price)}</p>
                <button
                  type="button"
                  onClick={() => quickAdd(item)}
                  className={`${btnSmOutline} mt-3 w-full`}
                >
                  + Tambah Cepat
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <Modal open={zoomOpen} onClose={() => setZoomOpen(false)} title={product.name} wide>
        <div className="relative aspect-[4/5] max-h-[70vh] w-full overflow-hidden bg-cream-200">
          <Image src={product.images[imageIndex]} alt={product.name} fill sizes="(max-width: 1024px) 100vw, 800px" className="object-contain" />
        </div>
      </Modal>

      <Modal open={guideOpen} onClose={() => setGuideOpen(false)} title="Panduan Ukuran">
        <p className="text-sm text-ink-soft">Ukuran dalam sentimeter dengan toleransi ±1 cm.</p>
        <table className="mt-5 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-ink/20 text-left text-xs uppercase text-ink-muted">
              <th className="py-2">Ukuran</th>
              <th className="py-2">Dada</th>
              <th className="py-2">Pinggang</th>
              <th className="py-2">Panjang</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['S', '52', '44', '68'],
              ['M', '55', '47', '70'],
              ['L', '58', '50', '72'],
              ['XL', '61', '53', '74'],
            ].map((row) => (
              <tr key={row[0]} className="border-b border-ink/10">
                {row.map((cell, index) => (
                  <td key={index} className="py-2.5">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Modal>

      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title="Detail Busana">
        <div className="space-y-3 text-sm text-ink-soft">
          <p><strong className="text-ink">SKU:</strong> {product.sku}</p>
          <p><strong className="text-ink">Bahan:</strong> {product.material}</p>
          <p><strong className="text-ink">Seri:</strong> {product.series}</p>
          <p>{product.description}</p>
        </div>
      </Modal>
    </div>
  );
}

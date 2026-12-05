import { ArrowRight, Plus } from 'lucide-react';
import { Fragment } from 'react';
import Image from '@/components/safe-image';
import Link from 'next/link';
import { Breadcrumb } from '@/components/breadcrumb';
import { Footer } from '@/components/footer';
import { ProductCard } from '@/components/product-card';
import { SplitHeading } from '@/components/split-heading';
import { getCollectionsWithProducts } from '@/data/collections';
import { getProductBySlug, products } from '@/data/products';
import { formatRupiah } from '@/lib/format';
import { btnOutline, btnPrimary, containerClass, sectionTitle } from '@/lib/styles';

export const metadata = {
  title: 'Koleksi',
  description: 'Seri busana serat alami KARSA, dikurasi per tema dan dibuat dalam jumlah kecil.',
};

const OUTFIT_SLUGS = ['karsa-linen-oversized-shirt', 'pleated-studio-trousers', 'canvas-tote-mini'];

const priceRange = (min: number, max: number) =>
  min === max ? formatRupiah(min) : `${formatRupiah(min)} – ${formatRupiah(max)}`;

const SERI_WORDS = [
  'Nol',
  'Satu',
  'Dua',
  'Tiga',
  'Empat',
  'Lima',
  'Enam',
  'Tujuh',
  'Delapan',
  'Sembilan',
  'Sepuluh',
];
const seriLabel = (count: number) => SERI_WORDS[count] ?? String(count);

export default function KoleksiPage() {
  const collections = getCollectionsWithProducts();
  const jumlahSeri = seriLabel(collections.length);
  const outfit = OUTFIT_SLUGS.map((slug) => getProductBySlug(slug)).filter(
    (product): product is NonNullable<typeof product> => Boolean(product),
  );
  const outfitTotal = outfit.reduce((sum, product) => sum + product.price, 0);

  return (
    <>
      {/* Pembuka + daftar isi */}
      <section className={`${containerClass} pb-14 pt-10 lg:pb-20 lg:pt-14`}>
        <Breadcrumb items={[{ label: 'Koleksi' }]} />
        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-end lg:gap-20">
          <div>
            <SplitHeading as="h1" className="font-serif text-[40px] leading-[1.1] sm:text-5xl lg:text-[56px]">
              {`${jumlahSeri} seri, masing-masing dijahit sedikit.`}
            </SplitHeading>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-ink-soft sm:text-base">
              Setiap seri kami batasi di bawah 30 potong supaya penjahit sempat memperhatikan detail.
              Pilih seri yang cocok dengan hari Anda, atau lihat semuanya di{' '}
              <Link href="/katalog" className="underline underline-offset-4 hover:text-terracotta">
                katalog
              </Link>
              .
            </p>
          </div>

          <nav aria-label="Daftar koleksi">
            <ul className="border-t border-ink/15">
              {collections.map((collection) => (
                <li key={collection.slug} className="border-b border-ink/15">
                  <a
                    href={`#${collection.slug}`}
                    className="group flex items-baseline justify-between gap-4 py-3.5 transition-colors hover:text-terracotta"
                  >
                    <span className="font-serif text-lg">{collection.name}</span>
                    <span className="text-right text-xs text-ink-muted">
                      {collection.products.length} artikel
                      <span className="hidden sm:inline">
                        {' '}
                        · {priceRange(collection.priceMin, collection.priceMax)}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {/* Satu bagian per koleksi */}
      {collections.map((collection, index) => (
        <section
          key={collection.slug}
          id={collection.slug}
          className={`scroll-mt-24 py-14 lg:py-20 ${index % 2 === 0 ? 'bg-cream-100' : ''}`}
        >
          <div className={`${containerClass} grid gap-10 lg:grid-cols-[320px_1fr] lg:gap-16`}>
            <div className="lg:sticky lg:top-28 lg:self-start">
              <div className="flex items-center gap-4">
                <div className="relative hidden size-16 shrink-0 overflow-hidden bg-cream-200 sm:block">
                  <Image
                    src={collection.products[0].images[0]}
                    alt={`Sampul koleksi ${collection.name}`}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className={sectionTitle}>{collection.name}</h2>
                  <p className="mt-1 font-serif text-lg italic text-ink-soft">{collection.tagline}</p>
                </div>
              </div>
              <dl className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-xs">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-ink-muted">Harga</dt>
                  <dd className="text-right font-serif text-base text-terracotta">
                    {priceRange(collection.priceMin, collection.priceMax)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Jumlah</dt>
                  <dd className="text-right text-ink-soft">{collection.products.length} artikel</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Bahan</dt>
                  <dd className="text-right text-ink-soft">{collection.materials.join(', ')}</dd>
                </div>
              </dl>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">{collection.story}</p>
            </div>

            <div className="grid grid-cols-2 content-start gap-x-4 gap-y-10 xl:grid-cols-3 xl:gap-x-6">
              {collection.products.map((product, productIndex) => (
                <ProductCard key={product.id} product={product} index={productIndex} />
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* Padu padan */}
      {outfit.length === OUTFIT_SLUGS.length && (
        <section className={`${containerClass} py-16 lg:py-24`}>
          <div className="mb-10 max-w-xl">
            <SplitHeading className={sectionTitle}>Padu padan dari studio</SplitHeading>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              Satu contoh pasangan dari seri yang berbeda. Buka tiap produk untuk memilih warna dan ukuran.
            </p>
          </div>
          <div className="grid items-center gap-6 md:grid-cols-[1fr_auto_1fr_auto_1fr_auto]">
            {outfit.map((product, index) => (
              <Fragment key={product.id}>
                <Link href={`/produk/${product.slug}`} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden bg-cream-200">
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-3 font-serif text-base leading-snug">{product.name}</p>
                  <p className="mt-1 text-xs text-ink-muted">{formatRupiah(product.price)}</p>
                </Link>
                {index < outfit.length - 1 && (
                  <Plus aria-hidden size={20} strokeWidth={1.5} className="mx-auto hidden text-ink-muted md:block" />
                )}
              </Fragment>
            ))}
            <div className="md:pl-4">
              <p className="text-xs text-ink-muted">Jika dibeli bersamaan</p>
              <p className="mt-1 font-serif text-2xl text-terracotta">{formatRupiah(outfitTotal)}</p>
            </div>
          </div>
        </section>
      )}

      {/* Penutup */}
      <section className="border-t border-ink/10 bg-cream-100 py-16 lg:py-20">
        <div className={`${containerClass} flex flex-col items-start justify-between gap-6 md:flex-row md:items-center`}>
          <div className="max-w-lg">
            <h2 className={sectionTitle}>Belum menemukan yang pas?</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              Katalog memuat seluruh {products.length} artikel dan bisa disaring berdasarkan ukuran, warna, dan harga.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/katalog" className={btnPrimary}>
              Buka Katalog <ArrowRight size={16} />
            </Link>
            <Link href="/jurnal" className={btnOutline}>
              Baca Jurnal Studio
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

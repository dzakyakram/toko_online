import { ArrowRight, Quote } from 'lucide-react';
import Image from '@/components/safe-image';
import Link from 'next/link';
import { Footer } from '@/components/footer';
import { Guarantees } from '@/components/guarantees';
import { ProductCard } from '@/components/product-card';
import { Reveal } from '@/components/reveal';
import { SplitHeading } from '@/components/split-heading';
import { StudioVisit } from '@/components/studio-visit';
import { CATEGORIES } from '@/lib/constants';
import { formatRupiah } from '@/lib/format';
import { btnOutline, btnPrimary, containerClass, sectionTitle } from '@/lib/styles';
import { featuredProducts, getCategoryCounts, products } from '@/data/products';

const categoryImages: Record<string, string> = {
  atasan: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=80',
  bawahan: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80',
  aksesoris: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80',
};

export default function HomePage() {
  const counts = getCategoryCounts();
  const heroProduct = featuredProducts[0];

  return (
    <>
      {/* Hero */}
      <section className={`${containerClass} pt-12 pb-16 lg:pt-20 lg:pb-24`}>
        <div className="grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div className="animate-fade-up">
            <p className="mb-6 text-xs font-medium uppercase tracking-[0.28em] text-terracotta">
              Kurasi Serat Alami · Musim Gugur 2026
            </p>
            <SplitHeading as="h1" accent="dengan sendirinya." stagger={0.09} className="font-serif text-[42px] leading-[1.08] sm:text-5xl lg:text-[62px]">
              Busana yang jatuh
            </SplitHeading>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-ink-soft sm:text-base">
              Linen, katun, dan kanvas yang dipotong dengan tangan. Kami buat sedikit demi sedikit
              agar setiap jahitan punya alasan untuk bertahan lama.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
              <Link href="/katalog" className={`${btnPrimary} w-full sm:w-auto`}>
                Jelajahi Koleksi <ArrowRight size={16} />
              </Link>
              <Link href="/jurnal" className={`${btnOutline} w-full sm:w-auto`}>
                Baca Jurnal Studio
              </Link>
            </div>
            <div className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-ink/10 pt-6">
              {[
                { value: `${products.length}+`, label: 'Artikel terkurasi' },
                { value: '100%', label: 'Serat alami' },
                { value: '2', label: 'Penjahit lokal' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-serif text-2xl text-terracotta">{stat.value}</p>
                  <p className="mt-1 text-xs leading-snug text-ink-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden bg-cream-200 sm:aspect-[5/5]">
              <Image
                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=80"
                alt="Koleksi busana KARSA yang menggantung di studio"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <Link
              href={`/produk/${heroProduct.slug}`}
              className="absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-lg bg-cream-50/95 p-3 shadow-soft backdrop-blur transition hover:-translate-y-0.5 sm:bottom-6 sm:left-6 sm:right-auto sm:w-[290px]"
            >
              <div className="relative size-16 shrink-0 overflow-hidden bg-cream-200">
                <Image src={heroProduct.images[0]} alt={heroProduct.name} fill sizes="64px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs uppercase tracking-[0.16em] text-terracotta">Produk Unggulan</p>
                <p className="truncate font-serif text-sm">{heroProduct.name}</p>
                <p className="text-xs text-ink-soft">{formatRupiah(heroProduct.price)}</p>
              </div>
              <ArrowRight size={16} className="shrink-0 text-terracotta" />
            </Link>
          </div>
        </div>
      </section>

      {/* Nilai merek */}
      <section className="border-y border-ink/10 bg-cream-100 py-12">
        <div className={containerClass}>
          <Guarantees variant="brand" />
        </div>
      </section>

      {/* Kategori pilihan */}
      <section className={`${containerClass} py-16 lg:py-24`}>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-3 text-xs uppercase tracking-[0.24em] text-terracotta">Mulai dari sini</p>
            <SplitHeading className={sectionTitle}>Kategori Pilihan</SplitHeading>
          </div>
          <Link href="/katalog" className="text-sm text-ink-soft underline-offset-4 hover:text-terracotta hover:underline">
            Lihat semua kategori
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category, index) => (
            <Reveal key={category.id} delay={index * 0.1}>
            <Link href={`/katalog?kategori=${category.id}`} className="group block">
              <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
                <Image
                  src={categoryImages[category.id]}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-3 right-3 rounded-full bg-cream-50/90 px-3 py-1 text-xs text-ink">
                  {counts[category.id]} artikel
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif text-xl">{category.name}</h3>
                  <p className="mt-1 text-xs text-ink-muted">{category.description}</p>
                </div>
                <ArrowRight size={18} className="shrink-0 text-terracotta transition group-hover:translate-x-1" />
              </div>
            </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Koleksi terfavorit */}
      <section className="bg-cream-100 py-16 lg:py-24">
        <div className={containerClass}>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.24em] text-terracotta">Paling dicari</p>
              <SplitHeading className={sectionTitle}>Koleksi Terfavorit</SplitHeading>
            </div>
            <Link href="/katalog" className={btnOutline}>
              Lihat Seluruh Artikel <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {featuredProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Filosofi produksi */}
      <section className={`${containerClass} py-16 lg:py-24`}>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
            <Image
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80"
              alt="Proses produksi busana KARSA di studio"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="mb-3 text-xs uppercase tracking-[0.24em] text-terracotta">Filosofi produksi</p>
            <SplitHeading className={sectionTitle}>Lambat dibuat, lama dipakai.</SplitHeading>
            <Quote size={26} className="mt-6 text-terracotta" />
            <blockquote className="mt-3 font-serif text-xl italic leading-relaxed text-ink-soft">
              &ldquo;Kami tidak mengejar jumlah. Kami mengejar potongan yang masih terasa pas setelah
              dicuci kedua puluh kalinya.&rdquo;
            </blockquote>
            <p className="mt-4 text-xs uppercase tracking-[0.16em] text-ink-muted">— Ade</p>
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-ink/10 pt-6">
              {[
                { value: '48 jam', label: 'Proses jahit per potong' },
                { value: '< 30', label: 'Potong per seri' },
                { value: '0', label: 'Limbah kain terbuang' },
              ].map((metric) => (
                <div key={metric.label}>
                  <p className="font-serif text-2xl text-terracotta">{metric.value}</p>
                  <p className="mt-1 text-xs leading-snug text-ink-muted">{metric.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <StudioVisit />

      <Footer />
    </>
  );
}

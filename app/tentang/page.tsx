import { ArrowRight, Quote } from 'lucide-react';
import Image from '@/components/safe-image';
import Link from 'next/link';
import { Breadcrumb } from '@/components/breadcrumb';
import { Footer } from '@/components/footer';
import { Guarantees } from '@/components/guarantees';
import { Reveal } from '@/components/reveal';
import { SplitHeading } from '@/components/split-heading';
import { StudioVisit } from '@/components/studio-visit';
import { journalEntries } from '@/data/journal';
import { products } from '@/data/products';
import { BRAND_METRICS } from '@/lib/brand';
import { formatDate } from '@/lib/format';
import { btnOutline, btnPrimary, containerClass, sectionTitle } from '@/lib/styles';

export const metadata = {
  title: 'Tentang Kami',
  description:
    'KARSA adalah studio busana serat alami di Medan. Kami menjahit linen, katun, dan kanvas dalam jumlah kecil bersama penjahit lokal.',
};

const STEPS = [
  {
    title: 'Pola',
    text: 'Proporsi dan arah serat kami tentukan sejak pola, karena dari sinilah jatuhnya busana ditentukan.',
  },
  {
    title: 'Potong',
    text: 'Kain dipotong per seri, tidak pernah lebih dari 30 potong. Sisa potongan dikumpulkan, bukan dibuang.',
  },
  {
    title: 'Jahit',
    text: 'Penjahit mengerjakan kampuh, kancing, dan detail lain dengan tangan. Satu potong menghabiskan sekitar 48 jam proses jahit.',
  },
  {
    title: 'Periksa',
    text: 'Setiap potong diperiksa sebelum dikemas, supaya cacat kecil tertangkap di studio dan tidak sampai ke pembeli.',
  },
];

const FIBERS = [
  {
    name: 'Linen',
    query: 'linen',
    text: 'Berasal dari serat rami. Teksturnya sedikit kasar dengan sirkulasi udara yang baik, jadi cocok untuk iklim tropis.',
  },
  {
    name: 'Katun',
    query: 'katun',
    text: 'Lebih halus dan stabil. Kami memakai gramasi ringan untuk kemeja dan lebih tebal untuk kaos yang strukturnya perlu bertahan.',
  },
  {
    name: 'Kanvas',
    query: 'kanvas',
    text: 'Anyaman rapat yang kokoh. Kami memakainya untuk jaket dan tas karena kuat menahan beban dan enak dipakai setiap hari.',
  },
];

/** Hitung artikel dengan aturan yang sama seperti pencarian di katalog (nama, bahan, SKU). */
const countArticles = (query: string) =>
  products.filter((product) =>
    [product.name, product.material, product.sku].some((field) => field.toLowerCase().includes(query)),
  ).length;

export default function TentangPage() {
  const latestEntries = [...journalEntries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  return (
    <>
      {/* Pembuka */}
      <section className={`${containerClass} pb-16 pt-10 lg:pb-24 lg:pt-14`}>
        <Breadcrumb items={[{ label: 'Tentang Kami' }]} />
        <div className="mt-10 grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <SplitHeading as="h1" className="font-serif text-[40px] leading-[1.1] sm:text-5xl lg:text-[56px]">
              Toko kecil di Medan, dijahit satu per satu.
            </SplitHeading>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-ink-soft sm:text-base">
              KARSA membuat busana dari linen, katun, dan kanvas bersama penjahit lokal. Kami memilih
              membuat sedikit dan rapi, supaya setiap potong layak dipakai lama.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/koleksi" className={btnPrimary}>
                Lihat Koleksi <ArrowRight size={16} />
              </Link>
              <a href="#kunjungi-studio" className={btnOutline}>
                Kunjungi Studio
              </a>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
            <Image
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1400&q=80"
              alt="Proses produksi busana KARSA di studio"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Cerita */}
      <section className="border-y border-ink/10 bg-cream-100 py-16 lg:py-24">
        <div className={`${containerClass} grid gap-10 lg:grid-cols-[320px_1fr] lg:gap-16`}>
          <SplitHeading className={sectionTitle}>Cerita kami</SplitHeading>
          <div className="max-w-2xl space-y-5 text-[15px] leading-[1.8] text-ink-soft">
            <p>
              KARSA adalah toko busana serat alami yang berbasis di Medan. Kami memotong dan menjahit
              dalam jumlah kecil, bekerja sama dengan penjahit lokal di Indonesia.
            </p>
            {/*
              TODO (isi oleh tim): paragraf asal-usul, misalnya kapan KARSA berdiri dan apa yang
              mendorong kalian memulainya. Sengaja dikosongkan agar tidak berisi fakta karangan.
            */}
            <p>
              Satu potong busana melewati tangan yang sama dari awal sampai akhir. Cara ini lambat,
              tetapi memudahkan kami menangkap cacat kecil sebelum sampai ke pembeli. Konsekuensinya
              jelas: stok bisa habis cepat dan sebagian ukuran tidak selalu tersedia. Kami menerimanya.
            </p>
            <figure className="border-l-2 border-terracotta pl-6 pt-2">
              <Quote size={22} className="text-terracotta" aria-hidden />
              <blockquote className="mt-2 font-serif text-xl italic leading-relaxed text-ink">
                &ldquo;Kami tidak mengejar jumlah. Kami mengejar potongan yang masih terasa pas setelah
                dicuci kedua puluh kalinya.&rdquo;
              </blockquote>
              <figcaption className="mt-3 text-xs uppercase tracking-[0.16em] text-ink-muted">— Ade</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Cara kerja (urutan nyata, jadi bernomor) */}
      <section className={`${containerClass} py-16 lg:py-24`}>
        <div className="mb-12 max-w-xl">
          <SplitHeading className={sectionTitle}>Cara kami bekerja</SplitHeading>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            Empat tahap yang sama untuk setiap seri. Kain sisa pemotongan kami jadikan lapisan dalam saku,
            tali, dan aksesoris.
          </p>
        </div>
        <ol className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <Reveal delay={index * 0.08}>
                <div className="border-t border-ink pt-4">
                  <p className="font-serif text-3xl text-terracotta" aria-hidden>
                    {index + 1}
                  </p>
                  <h3 className="mt-3 font-serif text-xl">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* Angka */}
      <section className="bg-ink py-14 text-cream-50 lg:py-16">
        <div className={containerClass}>
          <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {BRAND_METRICS.map((metric) => (
              <div key={metric.label}>
                <dd className="font-serif text-4xl text-terracotta-light lg:text-5xl">{metric.value}</dd>
                <dt className="mt-2 text-sm text-cream-300">{metric.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Tiga serat */}
      <section className={`${containerClass} py-16 lg:py-24`}>
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <SplitHeading className={sectionTitle}>Tiga serat yang kami pakai</SplitHeading>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              Memilih serat bukan soal mana yang terbaik, melainkan mana yang paling sesuai dengan fungsi
              potongannya.
            </p>
          </div>
          <Link
            href="/jurnal/mengenal-linen-katun-dan-kanvas"
            className="text-sm text-ink-soft underline underline-offset-4 hover:text-terracotta"
          >
            Baca selengkapnya di Jurnal
          </Link>
        </div>
        <div className="grid gap-10 md:grid-cols-3">
          {FIBERS.map((fiber, index) => (
            <Reveal key={fiber.name} delay={index * 0.08}>
              <h3 className="font-serif text-2xl">{fiber.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">{fiber.text}</p>
              <Link
                href={`/katalog?q=${fiber.query}`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm text-terracotta underline-offset-4 hover:underline"
              >
                {countArticles(fiber.query)} artikel <ArrowRight size={14} />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Dari jurnal */}
      <section className="border-y border-ink/10 bg-cream-100 py-16 lg:py-24">
        <div className={containerClass}>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <SplitHeading className={sectionTitle}>Dari Jurnal Studio</SplitHeading>
            <Link href="/jurnal" className={btnOutline}>
              Semua Tulisan <ArrowRight size={16} />
            </Link>
          </div>
          <ul className="grid gap-8 md:grid-cols-3">
            {latestEntries.map((entry) => (
              <li key={entry.slug}>
                <Link href={`/jurnal/${entry.slug}`} className="group block border-t border-ink/20 pt-4">
                  <p className="text-xs text-ink-muted">
                    {entry.category} · {formatDate(entry.date)} · {entry.readMinutes} menit baca
                  </p>
                  <h3 className="mt-2 font-serif text-xl leading-snug group-hover:text-terracotta">{entry.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{entry.excerpt}</p>
                  <p className="mt-3 text-xs text-ink-muted">Oleh {entry.author}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Komitmen */}
      <section className={`${containerClass} py-16 lg:py-20`}>
        <Guarantees />
      </section>

      <div id="kunjungi-studio" className="scroll-mt-24">
        <StudioVisit background="bg-cream-100" />
      </div>

      <Footer />
    </>
  );
}

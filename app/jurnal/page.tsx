import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Breadcrumb } from '@/components/breadcrumb';
import { Footer } from '@/components/footer';
import { Reveal } from '@/components/reveal';
import Image from '@/components/safe-image';
import { SplitHeading } from '@/components/split-heading';
import { journalEntries } from '@/data/journal';
import { formatDate } from '@/lib/format';
import { containerClass, sectionTitle } from '@/lib/styles';

export const metadata = { title: 'Jurnal Studio' };

export default function JurnalPage() {
  const [featured, ...rest] = journalEntries;

  return (
    <>
      <div className={`${containerClass} pb-20 pt-6`}>
        <Breadcrumb items={[{ label: 'Jurnal Studio' }]} />
        <div className="mt-8 max-w-2xl">
          <p className="mb-3 text-xs uppercase tracking-[0.24em] text-terracotta">Catatan dari studio</p>
          <SplitHeading as="h1" className={sectionTitle}>Jurnal Studio</SplitHeading>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-base">
            Catatan proses jahit, perawatan kain, dan cerita dari studio KARSA.
          </p>
        </div>

        <Reveal className="mt-12">
          <Link href={`/jurnal/${featured.slug}`} className="group grid items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
            <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
              <Image
                src={featured.cover}
                alt={featured.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-terracotta">
                {featured.category} · {formatDate(featured.date)}
              </p>
              <h2 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">{featured.title}</h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-base">{featured.excerpt}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-ink group-hover:text-terracotta">
                Baca selengkapnya <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        </Reveal>

        <div className="mt-16 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((entry, index) => (
            <Reveal key={entry.slug} delay={index * 0.08}>
              <Link href={`/jurnal/${entry.slug}`} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
                  <Image
                    src={entry.cover}
                    alt={entry.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="mt-4 text-xs uppercase tracking-[0.18em] text-terracotta">
                  {entry.category} · {entry.readMinutes} menit baca
                </p>
                <h3 className="mt-2 font-serif text-xl leading-snug group-hover:text-terracotta">{entry.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{entry.excerpt}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
      <Footer />
    </>
  );
}

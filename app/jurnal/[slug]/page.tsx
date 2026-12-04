import { ArrowLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumb } from '@/components/breadcrumb';
import { Footer } from '@/components/footer';
import Image from '@/components/safe-image';
import { getJournalEntry, journalEntries } from '@/data/journal';
import { formatDate } from '@/lib/format';
import { btnOutline, btnPrimary, containerClass } from '@/lib/styles';

export function generateStaticParams() {
  return journalEntries.map((entry) => ({ slug: entry.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  return { title: getJournalEntry(params.slug)?.title ?? 'Tulisan tidak ditemukan' };
}

export default function JournalEntryPage({ params }: { params: { slug: string } }) {
  const entry = getJournalEntry(params.slug);
  if (!entry) notFound();

  const others = journalEntries.filter((item) => item.slug !== entry.slug).slice(0, 2);

  return (
    <>
      <article className={`${containerClass} pb-20 pt-6`}>
        <Breadcrumb items={[{ label: 'Jurnal Studio', href: '/jurnal' }, { label: entry.title }]} />
        <header className="mx-auto mt-10 max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.22em] text-terracotta">
            {entry.category} · {entry.readMinutes} menit baca
          </p>
          <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">{entry.title}</h1>
          <p className="mt-5 text-sm text-ink-muted">
            Oleh {entry.author} · {formatDate(entry.date)}
          </p>
        </header>

        <div className="relative mx-auto mt-10 aspect-[16/9] max-w-4xl overflow-hidden bg-cream-200">
          <Image src={entry.cover} alt={entry.title} fill priority sizes="(max-width: 1024px) 100vw, 896px" className="object-cover" />
        </div>

        <div className="mx-auto mt-12 max-w-2xl space-y-6 text-base leading-[1.85] text-ink-soft">
          {entry.body.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>

        <div className="mx-auto mt-12 flex max-w-2xl flex-col gap-3 border-t border-ink/10 pt-8 sm:flex-row">
          <Link href="/jurnal" className={`${btnOutline} w-full sm:w-auto`}>
            <ArrowLeft /> Semua Tulisan
          </Link>
          <Link href="/katalog" className={`${btnPrimary} w-full sm:w-auto`}>
            Jelajahi Koleksi <ArrowRight />
          </Link>
        </div>

        {others.length > 0 && (
          <section className="mx-auto mt-16 max-w-4xl">
            <h2 className="font-serif text-2xl">Tulisan Lainnya</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {others.map((item) => (
                <Link
                  key={item.slug}
                  href={`/jurnal/${item.slug}`}
                  className="group rounded-lg border border-ink/10 p-5 transition hover:border-ink/30"
                >
                  <p className="text-xs uppercase tracking-[0.18em] text-terracotta">{item.category}</p>
                  <h3 className="mt-2 font-serif text-lg leading-snug group-hover:text-terracotta">{item.title}</h3>
                  <p className="mt-2 text-sm text-ink-soft">{item.excerpt}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
      <Footer />
    </>
  );
}

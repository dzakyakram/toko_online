import { SplitHeading } from '@/components/split-heading';
import { ArrowLeft, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { Footer } from '@/components/footer';
import { btnPrimary, containerClass, sectionTitle } from '@/lib/styles';

export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <>
      <div className={`${containerClass} py-24`}>
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-cream-200 text-terracotta">
            <Sparkles size={28} strokeWidth={1.5} />
          </div>
          <p className="mt-6 text-xs uppercase tracking-[0.24em] text-terracotta">Segera Hadir</p>
          <SplitHeading as="h1" className={`mt-3 ${sectionTitle}`}>{title}</SplitHeading>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">{description}</p>
          <Link href="/" className={`${btnPrimary} mt-8 inline-flex`}>
            <ArrowLeft size={16} /> Kembali ke Beranda
          </Link>
        </div>
      </div>
      <Footer />
    </>
  );
}

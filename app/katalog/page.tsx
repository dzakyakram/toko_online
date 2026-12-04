import { Suspense } from 'react';
import { CatalogView } from '@/components/catalog-view';
import { Footer } from '@/components/footer';

export const metadata = {
  title: 'Semua Koleksi Busana',
  description: 'Jelajahi dan saring koleksi busana serat alami KARSA.',
};

export default function KatalogPage() {
  return (
    <>
      <Suspense fallback={<div className="mx-auto h-[70vh] max-w-[1240px] px-8 py-16 text-sm text-ink-muted">Memuat katalog...</div>}>
        <CatalogView />
      </Suspense>
      <Footer />
    </>
  );
}

'use client';

import { SplitHeading } from '@/components/split-heading';
import { LayoutGrid, List, Search, SlidersHorizontal, X } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Breadcrumb } from '@/components/breadcrumb';
import { FilterPanel, type CatalogFilters } from '@/components/filter-panel';
import { Guarantees } from '@/components/guarantees';
import { ProductCard } from '@/components/product-card';
import { products } from '@/data/products';
import { btnPrimary, btnSmOutline, containerClass, sectionTitle } from '@/lib/styles';

const PER_PAGE = 9;
const FILTER_KEYS = ['q', 'kategori', 'ukuran', 'warna', 'min', 'max', 'stok', 'page'];

const emptyFilters: CatalogFilters = {
  q: '',
  kategori: [],
  ukuran: [],
  warna: [],
  min: '',
  max: '',
  stok: false,
};

function filtersFromParams(params: URLSearchParams): CatalogFilters {
  return {
    q: params.get('q') ?? '',
    kategori: (params.get('kategori') ?? '').split(',').filter(Boolean),
    ukuran: (params.get('ukuran') ?? '').split(',').filter(Boolean),
    warna: (params.get('warna') ?? '').split(',').filter(Boolean),
    min: params.get('min') ?? '',
    max: params.get('max') ?? '',
    stok: params.get('stok') === '1',
  };
}

export function CatalogView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [draft, setDraft] = useState<CatalogFilters>(() => filtersFromParams(searchParams));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchText, setSearchText] = useState(searchParams.get('q') ?? '');

  useEffect(() => {
    setDraft(filtersFromParams(searchParams));
    setSearchText(searchParams.get('q') ?? '');
  }, [searchParams]);

  const active = useMemo(() => filtersFromParams(searchParams), [searchParams]);
  const sort = searchParams.get('sort') ?? 'terbaru';
  const view = searchParams.get('view') === 'list' ? 'list' : 'grid';
  const requestedPage = Number(searchParams.get('page') ?? '1');

  const filtered = useMemo(() => {
    const result = products.filter((product) => {
      const query = active.q.trim().toLowerCase();
      if (
        query &&
        !product.name.toLowerCase().includes(query) &&
        !product.material.toLowerCase().includes(query) &&
        !product.sku.toLowerCase().includes(query)
      ) {
        return false;
      }
      if (active.kategori.length && !active.kategori.includes(product.category)) return false;
      if (
        active.ukuran.length &&
        !product.variants.some((variant) =>
          variant.sizes.some((size) => active.ukuran.includes(size.size) && size.stock > 0),
        )
      ) {
        return false;
      }
      if (active.warna.length && !product.variants.some((variant) => active.warna.includes(variant.color))) {
        return false;
      }
      if (active.min && product.price < Number(active.min)) return false;
      if (active.max && product.price > Number(active.max)) return false;
      if (
        active.stok &&
        !product.variants.some((variant) => variant.sizes.some((size) => size.stock > 0))
      ) {
        return false;
      }
      return true;
    });

    switch (sort) {
      case 'harga_asc':
        return result.sort((a, b) => a.price - b.price);
      case 'harga_desc':
        return result.sort((a, b) => b.price - a.price);
      case 'rating':
        return result.sort((a, b) => b.rating - a.rating);
      default:
        return result;
    }
  }, [active, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const page = Math.min(Math.max(1, requestedPage || 1), totalPages);
  const start = (page - 1) * PER_PAGE;
  const visible = filtered.slice(start, start + PER_PAGE);

  const updateParams = (mutate: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString());
    mutate(params);
    const query = params.toString();
    router.push(`/katalog${query ? `?${query}` : ''}`);
  };

  const applyFilters = () => {
    updateParams((params) => {
      FILTER_KEYS.forEach((key) => params.delete(key));
      if (draft.q.trim()) params.set('q', draft.q.trim());
      if (draft.kategori.length) params.set('kategori', draft.kategori.join(','));
      if (draft.ukuran.length) params.set('ukuran', draft.ukuran.join(','));
      if (draft.warna.length) params.set('warna', draft.warna.join(','));
      if (draft.min) params.set('min', draft.min);
      if (draft.max) params.set('max', draft.max);
      if (draft.stok) params.set('stok', '1');
    });
    setDrawerOpen(false);
  };

  const resetFilters = () => {
    setDraft(emptyFilters);
    setSearchText('');
    updateParams((params) => FILTER_KEYS.forEach((key) => params.delete(key)));
  };

  const activeFilterCount =
    active.kategori.length + active.ukuran.length + active.warna.length + (active.min ? 1 : 0) + (active.max ? 1 : 0) + (active.stok ? 1 : 0);

  return (
    <div className={containerClass}>
      <div className="py-10">
        <Breadcrumb items={[{ label: 'Katalog' }]} />
      </div>

      <div className="mb-10 flex flex-wrap items-end justify-between gap-6 border-b border-ink/10 pb-8">
        <div>
          <SplitHeading as="h1" className={sectionTitle}>Semua Koleksi Busana</SplitHeading>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
            Potongan sederhana dari serat alami, dijahit satu per satu. Saring sesuai ukuran, warna,
            dan anggaranmu.
          </p>
        </div>
        <span className="rounded-full border border-ink/20 px-4 py-2 text-xs text-ink-soft">
          {filtered.length} busana ditemukan
        </span>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <form
          className="flex min-w-[220px] flex-1 items-center gap-2 border-b border-ink/25 pb-2 sm:max-w-xs"
          onSubmit={(event) => {
            event.preventDefault();
            setDraft((current) => ({ ...current, q: searchText }));
            updateParams((params) => {
              if (searchText.trim()) params.set('q', searchText.trim());
              else params.delete('q');
              params.delete('page');
            });
          }}
        >
          <Search size={16} className="text-ink-muted" />
          <input
            aria-label="Cari nama produk"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Cari nama produk..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-ink-muted"
          />
          {searchText && (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => {
                setSearchText('');
                updateParams((params) => {
                  params.delete('q');
                  params.delete('page');
                });
              }}
            >
              <X size={15} className="text-ink-muted" />
            </button>
          )}
        </form>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-ink/25 px-5 py-2.5 text-sm font-medium transition hover:border-ink lg:hidden"
        >
          <SlidersHorizontal size={16} /> Filter
          {activeFilterCount > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-terracotta text-xs text-white">
              {activeFilterCount}
            </span>
          )}
        </button>

        <label className="ml-auto flex items-center gap-2 text-xs text-ink-soft">
          Urutkan
          <select
            aria-label="Urutkan produk"
            value={sort}
            onChange={(event) =>
              updateParams((params) => {
                if (event.target.value === 'terbaru') params.delete('sort');
                else params.set('sort', event.target.value);
                params.delete('page');
              })
            }
            className="min-h-[40px] rounded-full border border-ink/25 bg-transparent px-4 py-2 text-xs text-ink outline-none transition hover:border-ink focus:border-terracotta"
          >
            <option value="terbaru">Koleksi Terbaru</option>
            <option value="harga_asc">Harga Terendah</option>
            <option value="harga_desc">Harga Tertinggi</option>
            <option value="rating">Rating Tertinggi</option>
          </select>
        </label>

        <div className="flex items-center overflow-hidden rounded-full border border-ink/25">
          <button
            type="button"
            aria-label="Tampilan grid"
            aria-pressed={view === 'grid'}
            onClick={() => updateParams((params) => params.set('view', 'grid'))}
            className={`grid size-10 place-items-center ${view === 'grid' ? 'bg-ink text-cream-50' : 'text-ink-muted'}`}
          >
            <LayoutGrid size={16} />
          </button>
          <button
            type="button"
            aria-label="Tampilan daftar"
            aria-pressed={view === 'list'}
            onClick={() => updateParams((params) => params.set('view', 'list'))}
            className={`grid size-10 place-items-center ${view === 'list' ? 'bg-ink text-cream-50' : 'text-ink-muted'}`}
          >
            <List size={16} />
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <FilterPanel
              filters={draft}
              setFilters={setDraft}
              onApply={applyFilters}
              onReset={resetFilters}
            />
          </div>
        </aside>

        <div className="min-w-0">
          <p className="mb-5 text-xs text-ink-muted">
            Menampilkan {filtered.length === 0 ? 0 : start + 1}–
            {Math.min(start + PER_PAGE, filtered.length)} dari {filtered.length} busana
          </p>

          {visible.length === 0 ? (
            <div className="flex min-h-[380px] flex-col items-center justify-center rounded-lg border border-dashed border-ink/20 text-center">
              <p className="font-serif text-2xl">Tidak ada produk yang cocok</p>
              <p className="mt-2 max-w-sm text-sm text-ink-muted">
                Coba ubah kata kunci atau hapus beberapa filter untuk melihat lebih banyak busana.
              </p>
              <button type="button" onClick={resetFilters} className={`${btnPrimary} mt-6`}>
                Reset Semua Filter
              </button>
            </div>
          ) : view === 'list' ? (
            <div className="divide-y divide-ink/10 overflow-hidden rounded-lg border border-ink/10">
              {visible.map((product, index) => (
                <ProductCard key={product.id} product={product} view="list" index={index} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:gap-x-6">
              {visible.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav className="mt-14 flex flex-wrap items-center justify-center gap-2" aria-label="Paginasi katalog">
              <button
                type="button"
                disabled={page === 1}
                onClick={() =>
                  updateParams((params) => params.set('page', String(page - 1)))
                }
                className={`${btnSmOutline} min-h-[40px] px-4`}
              >
                Sebelumnya
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                <button
                  key={number}
                  type="button"
                  aria-current={number === page ? 'page' : undefined}
                  onClick={() => updateParams((params) => params.set('page', String(number)))}
                  className={`grid size-10 place-items-center rounded-full text-xs font-medium transition-colors ${
                    number === page ? 'bg-ink text-cream-50' : 'border border-ink/20 hover:border-ink'
                  }`}
                >
                  {number}
                </button>
              ))}
              <button
                type="button"
                disabled={page === totalPages}
                onClick={() => updateParams((params) => params.set('page', String(page + 1)))}
                className={`${btnSmOutline} min-h-[40px] px-4`}
              >
                Berikutnya
              </button>
            </nav>
          )}
        </div>
      </div>

      <div className="mt-20">
        <Guarantees />
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-[75] lg:hidden">
          <button
            type="button"
            aria-label="Tutup filter"
            className="absolute inset-0 bg-ink/50"
            onClick={() => setDrawerOpen(false)}
          />
          <div data-lenis-prevent className="absolute bottom-0 right-0 top-0 w-[min(360px,90vw)] overflow-y-auto bg-cream-50 p-5 shadow-xl animate-fade-up">
            <FilterPanel
              filters={draft}
              setFilters={setDraft}
              onApply={applyFilters}
              onReset={resetFilters}
              onClose={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

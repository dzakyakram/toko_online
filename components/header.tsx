'use client';

import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { UserMenu } from '@/components/user-menu';
import { useHydrated } from '@/hooks/use-hydrated';
import { containerClass } from '@/lib/styles';
import { countCartQuantity } from '@/lib/pricing';
import { useCartStore } from '@/store/cart';
import { useWishlistStore } from '@/store/wishlist';

const NAV = [
  { href: '/', label: 'Beranda' },
  { href: '/katalog', label: 'Katalog' },
  { href: '/koleksi', label: 'Koleksi' },
  { href: '/tentang', label: 'Tentang Kami' },
  { href: '/jurnal', label: 'Jurnal' },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHydrated();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const items = useCartStore((state) => state.items);
  const wishlist = useWishlistStore((state) => state.productIds);
  const cartCount = hydrated ? countCartQuantity(items) : 0;
  const wishlistCount = hydrated ? wishlist.length : 0;

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <>
      <div className="bg-ink py-2 text-center text-xs tracking-[0.16em] text-cream-200">
        SERAT ALAMI, JAHITAN LOKAL · GRATIS ONGKIR DENGAN KODE KARSAFREESHIP
      </div>
      <header className="sticky top-0 z-50 border-b border-ink/10 bg-cream-50/95 backdrop-blur">
        <div className={`${containerClass} flex h-[74px] items-center gap-2 sm:gap-6`}>
          <button
            type="button"
            aria-label="Buka menu"
            onClick={() => setMenuOpen(true)}
            className="-ml-2 grid size-11 place-items-center rounded-full text-ink transition hover:bg-cream-200 lg:hidden"
          >
            <Menu size={22} />
          </button>

          <Link href="/" className="group flex items-baseline gap-2" aria-label="KARSA beranda">
            <span className="font-serif text-[26px] tracking-[0.18em] text-ink">KARSA</span>
            <span className="hidden text-xs tracking-[0.2em] text-terracotta sm:block">STUDIO</span>
          </Link>

          <nav className="ml-4 hidden items-center gap-7 lg:flex" aria-label="Navigasi utama">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-2 text-[13px] transition-colors hover:text-terracotta ${
                  isActive(item.href) ? 'text-ink' : 'text-ink-soft'
                }`}
              >
                {item.label}
                {isActive(item.href) && (
                  <span className="absolute -bottom-0.5 left-0 h-px w-full bg-terracotta" />
                )}
              </Link>
            ))}
          </nav>

          <form
            className="ml-auto hidden max-w-[230px] flex-1 items-center border-b border-ink/25 py-1.5 md:flex"
            onSubmit={(event) => {
              event.preventDefault();
              router.push(`/katalog${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
            }}
          >
            <input
              aria-label="Cari produk"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari busana..."
              className="w-full bg-transparent text-xs text-ink outline-none placeholder:text-ink-muted"
            />
            <button type="submit" aria-label="Cari" className="grid size-9 place-items-center text-ink-soft hover:text-terracotta">
              <Search size={16} />
            </button>
          </form>

          <div className="ml-auto flex items-center gap-1 sm:gap-3 md:ml-2">
            <Link
              href="/wishlist"
              aria-label={`Wishlist, ${wishlistCount} produk`}
              className="relative hidden size-11 place-items-center rounded-full text-ink-soft transition hover:bg-cream-200 hover:text-terracotta min-[360px]:grid"
            >
              <Heart size={20} />
              {wishlistCount > 0 && (
                <span className="absolute right-0 top-0.5 grid size-5 place-items-center rounded-full bg-terracotta text-[11px] font-semibold leading-none text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>
            <Link
              href="/keranjang"
              aria-label={`Keranjang, ${cartCount} item`}
              className="relative grid size-11 place-items-center rounded-full text-ink-soft transition hover:bg-cream-200 hover:text-terracotta"
            >
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute right-0 top-0.5 grid size-5 place-items-center rounded-full bg-terracotta text-[11px] font-semibold leading-none text-white">
                  {cartCount}
                </span>
              )}
            </Link>
            <UserMenu />
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            className="absolute inset-0 bg-ink/50"
            onClick={() => setMenuOpen(false)}
          />
          <div className="relative h-full w-[82%] max-w-[320px] bg-cream-50 p-6 shadow-xl animate-fade-up">
            <div className="mb-8 flex items-center justify-between">
              <span className="font-serif text-2xl tracking-[0.18em]">KARSA</span>
              <button type="button" aria-label="Tutup menu" onClick={() => setMenuOpen(false)} className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-cream-200">
                <X size={22} />
              </button>
            </div>
            <nav className="flex flex-col" aria-label="Navigasi seluler">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`border-b border-ink/10 py-4 font-serif text-xl ${
                    isActive(item.href) ? 'text-terracotta' : 'text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-6 flex flex-col gap-3 text-sm font-semibold text-terracotta">
              <Link
                href="/akun"
                className="inline-flex items-center gap-2"
                onClick={() => setMenuOpen(false)}
              >
                Akun Saya <span aria-hidden>→</span>
              </Link>
              <Link
                href="/wishlist"
                className="inline-flex items-center gap-2"
                onClick={() => setMenuOpen(false)}
              >
                Wishlist <span aria-hidden>→</span>
              </Link>
            </div>
            <form
              className="mt-8 flex items-center border-b border-ink/30 pb-2"
              onSubmit={(event) => {
                event.preventDefault();
                setMenuOpen(false);
                router.push(`/katalog${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
              }}
            >
              <input
                aria-label="Cari produk"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari busana..."
                className="w-full bg-transparent text-sm outline-none"
              />
              <button type="submit" aria-label="Cari" className="grid size-11 place-items-center">
                <Search size={18} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

'use client';

import { ArrowLeft, Check, Lock, MessageCircle, ShieldCheck } from 'lucide-react';
import Image from '@/components/safe-image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { saveCart } from '@/app/actions/account';
import { createOrder } from '@/app/actions/orders';
import { AddressPicker } from '@/components/address-picker';
import { Breadcrumb } from '@/components/breadcrumb';
import { OrderSummary } from '@/components/order-summary';
import { SplitHeading } from '@/components/split-heading';
import { Stepper } from '@/components/stepper';
import { VoucherInput } from '@/components/voucher-input';
import { products } from '@/data/products';
import { COURIERS, PAYMENT_METHODS, type VoucherCode } from '@/lib/constants';
import { formatRupiah } from '@/lib/format';
import { calculateTotals, getCourier, getProduct } from '@/lib/pricing';
import { btnOutline, btnPrimary, containerClass, inputClass, labelClass } from '@/lib/styles';
import { useAuth } from '@/hooks/use-auth';
import { useHydrated } from '@/hooks/use-hydrated';
import { useCartStore } from '@/store/cart';

type CheckoutPayment = 'midtrans';

export function CheckoutView() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { items, voucher, setVoucher, clearCart } = useCartStore();
  const { user, profile, addresses, loading: authLoading } = useAuth();

  const [addressId, setAddressId] = useState('');
  const [courierNote, setCourierNote] = useState('');
  const [courierId, setCourierId] = useState('promo');
  const [paymentMethod, setPaymentMethod] = useState<CheckoutPayment>('midtrans');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  // Mencegah efek "keranjang kosong" mengalihkan ke /keranjang setelah pesanan dibuat.
  const submittingRef = useRef(false);

  const selectedAddress = addresses.find((address) => address.id === addressId) ?? null;
  const totals = calculateTotals({ items, products, courierId, voucher });
  const courier = getCourier(courierId);

  useEffect(() => {
    if (!hydrated || authLoading || user) return;
    router.replace('/masuk?next=%2Fcheckout');
  }, [hydrated, authLoading, user, router]);

  useEffect(() => {
    if (addressId || addresses.length === 0) return;
    const primary = addresses.find((address) => address.isPrimary) ?? addresses[0];
    setAddressId(primary.id);
  }, [addresses, addressId]);

  useEffect(() => {
    setCourierNote(selectedAddress?.courierNote ?? '');
  }, [selectedAddress?.id, selectedAddress?.courierNote]);

  useEffect(() => {
    if (hydrated && !authLoading && items.length === 0 && !submittingRef.current) router.replace('/keranjang');
  }, [hydrated, authLoading, items.length, router]);

  if (!hydrated || authLoading || !user) {
    return <div className={`${containerClass} py-16 text-sm text-ink-muted`}>Memeriksa sesi dan keranjang...</div>;
  }

  if (items.length === 0) {
    return <div className={`${containerClass} py-16 text-sm text-ink-muted`}>Mengarahkan ke keranjang...</div>;
  }

  const handlePay = async () => {
    if (!selectedAddress) {
      setError('Tambahkan dan pilih alamat pengiriman terlebih dahulu.');
      return;
    }
    if (!PAYMENT_METHODS.find((method) => method.id === paymentMethod)?.available) {
      setError('Metode pembayaran ini belum tersedia.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      // Pastikan perubahan keranjang terbaru sudah masuk database sebelum dihitung server.
      await saveCart(items);
      const order = await createOrder({
        addressId: selectedAddress.id,
        courierId,
        paymentMethod,
        voucher,
        courierNote: courierNote.trim() || undefined,
      });
      clearCart();
      submittingRef.current = true;
      router.push(`/pembayaran/${order.id}`);
    } catch (caught) {
      submittingRef.current = false;
      setError(caught instanceof Error ? caught.message : 'Pesanan gagal dibuat. Silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  const phone = profile?.phone || selectedAddress?.phone || '-';

  return (
    <div className={containerClass}>
      <div className="py-10">
        <Breadcrumb
          items={[
            { label: 'Keranjang', href: '/keranjang' },
            { label: 'Checkout' },
          ]}
        />
      </div>

      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <SplitHeading as="h1" className="font-serif text-3xl sm:text-4xl">Checkout & Pembayaran</SplitHeading>
          <p className="mt-2 text-sm text-ink-muted">Periksa detail pesanan sebelum melanjutkan.</p>
        </div>
        <div className="w-full max-w-xl">
          <Stepper active={2} />
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-10">
          <section>
            <h2 className="mb-5 font-serif text-2xl">1. Informasi Kontak</h2>
            <div className="grid gap-4 rounded-lg border border-ink/10 bg-cream-100 p-5 sm:grid-cols-2">
              <div>
                <p className={labelClass}>Nama</p>
                <p className="text-sm font-medium">{profile?.fullName || user.email?.split('@')[0]}</p>
              </div>
              <div>
                <p className={labelClass}>Email</p>
                <p className="break-all text-sm">{user.email}</p>
              </div>
              <div>
                <p className={labelClass}>Nomor WhatsApp</p>
                <p className="text-sm">{phone}</p>
              </div>
              <div className="flex items-end">
                <Link href="/akun/profil" className="text-xs font-semibold text-terracotta hover:underline">
                  Ubah data profil →
                </Link>
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-5 font-serif text-2xl">2. Alamat Pengiriman</h2>
            <AddressPicker addresses={addresses} value={addressId} onChange={setAddressId} />
            <div className="mt-5">
              <label htmlFor="courier-note" className={labelClass}>Instruksi untuk Kurir (opsional)</label>
              <input
                id="courier-note"
                value={courierNote}
                onChange={(event) => setCourierNote(event.target.value)}
                placeholder="Contoh: titip ke resepsionis, gedung lantai 3"
                className={inputClass}
              />
            </div>
          </section>

          <section>
            <h2 className="mb-5 font-serif text-2xl">3. Pilih Pengiriman</h2>
            <div className="space-y-3">
              {COURIERS.map((option) => (
                <label
                  key={option.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition ${
                    courierId === option.id ? 'border-terracotta bg-terracotta/5' : 'border-ink/15 hover:border-ink/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="courier"
                    checked={courierId === option.id}
                    onChange={() => setCourierId(option.id)}
                    className="size-4 accent-terracotta"
                  />
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{option.name}</span>
                    <span className="mt-0.5 block text-xs text-ink-muted">{option.description}</span>
                  </span>
                  <span className="text-right text-sm font-medium tabular-nums">
                    {option.id === 'promo' && voucher === 'KARSAFREESHIP' ? (
                      <>
                        <span className="block text-terracotta">GRATIS</span>
                        <span className="block text-xs font-normal text-ink-muted line-through">
                          {formatRupiah(option.price)}
                        </span>
                      </>
                    ) : (
                      formatRupiah(option.price)
                    )}
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-3 text-xs text-ink-muted">
              Ongkir dihitung ulang otomatis: saat ini {formatRupiah(totals.shipping)}.
            </p>
          </section>

          <section>
            <h2 className="mb-5 font-serif text-2xl">4. Metode Pembayaran</h2>
            <div className="space-y-3">
              {PAYMENT_METHODS.map((method) => (
                <label
                  key={method.id}
                  className={`flex items-center gap-3 rounded-lg border p-4 transition ${
                    !method.available
                      ? 'cursor-not-allowed border-ink/10 opacity-60'
                      : paymentMethod === method.id
                        ? 'border-terracotta bg-terracotta/5'
                        : 'cursor-pointer border-ink/15 hover:border-ink/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    disabled={!method.available}
                    checked={paymentMethod === method.id}
                    onChange={() => {
                      if (method.id === 'midtrans') setPaymentMethod(method.id);
                    }}
                    className="size-4 accent-terracotta"
                  />
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{method.name}</span>
                    <span className="mt-0.5 block text-xs text-ink-muted">{method.description}</span>
                  </span>
                  {!method.available && <span className="text-xs text-ink-muted">Belum tersedia</span>}
                  {method.available && <span className="text-xs text-terracotta">Tersedia</span>}
                </label>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-5 font-serif text-2xl">Item Pesanan</h2>
            <div className="divide-y divide-ink/10 rounded-lg border border-ink/10 px-5">
              {items.map((item) => {
                const product = getProduct(item.productId, products);
                if (!product) return null;
                return (
                  <div key={`${item.productId}-${item.color}-${item.size}`} className="flex items-center gap-4 py-4">
                    <div className="relative size-16 shrink-0 overflow-hidden bg-cream-200">
                      <Image src={product.images[0]} alt={product.name} fill sizes="64px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-sm">{product.name}</p>
                      <p className="text-xs text-ink-muted">{item.color} · {item.size} · {item.qty} pcs</p>
                    </div>
                    <p className="text-sm tabular-nums">{formatRupiah(product.price * item.qty)}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="rounded-lg bg-cream-100 p-5 text-sm text-ink-soft">
            <p className="flex items-center gap-2 font-medium text-ink">
              <ShieldCheck size={18} className="text-terracotta" /> Pembayaran aman lewat Midtrans
            </p>
            <p className="mt-2 text-xs leading-relaxed">
              Nominal pembayaran dibuat sesuai total pesanan. Untuk demo tugas, gunakan mode sandbox
              Midtrans (tanpa uang nyata). Butuh bantuan ukuran? Hubungi konsultasi via{' '}
              <a
                href="https://wa.me/6282181472950"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-terracotta underline-offset-2 hover:underline"
              >
                <MessageCircle size={13} /> WhatsApp studio
              </a>
              .
            </p>
          </div>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-28 lg:h-fit">
          <div className="rounded-lg border border-ink/10 bg-cream-100 p-6">
            <OrderSummary totals={totals} courierName={courier.name} />
            <div className="mt-6 border-t border-ink/10 pt-6">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-ink-soft">Voucher</h3>
              <VoucherInput
                voucher={voucher}
                onApply={(code: VoucherCode) => setVoucher(code)}
                onRemove={() => setVoucher(undefined)}
              />
            </div>
            {error && <p role="alert" className="mt-4 text-xs font-medium text-terracotta">{error}</p>}
            <button type="button" onClick={() => void handlePay()} disabled={busy} className={`${btnPrimary} mt-6 w-full`}>
              <Lock size={16} /> {busy ? 'Membuat Pesanan...' : 'Bayar Sekarang'}
            </button>
            <Link href="/keranjang" className="mt-4 flex items-center justify-center gap-2 text-xs text-ink-soft hover:text-terracotta">
              <ArrowLeft size={14} /> Kembali ke keranjang
            </Link>
            <p className="mt-4 flex items-center justify-center gap-1 text-center text-xs text-ink-muted">
              <Check size={13} /> Nominal pembayaran otomatis sesuai total pesanan.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

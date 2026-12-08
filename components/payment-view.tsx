'use client';

import { AlertCircle, Check, Clock3, CreditCard, Loader2, MapPin, RefreshCw, ShieldCheck, X } from 'lucide-react';
import Image from '@/components/safe-image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createMidtransPayment, getOrder, syncPaymentStatus } from '@/app/actions/orders';
import { Breadcrumb } from '@/components/breadcrumb';
import { OrderSummary } from '@/components/order-summary';
import { Stepper } from '@/components/stepper';
import { products } from '@/data/products';
import { MIDTRANS_CLIENT_KEY, MIDTRANS_SNAP_JS, isMidtransPublicConfigured } from '@/lib/midtrans/public';
import { formatCountdown, formatDate, formatDateTime, formatRupiah } from '@/lib/format';
import { remainingPaymentMs } from '@/lib/orders';
import { getProduct, totalsFromOrder } from '@/lib/pricing';
import { btnOutline, btnPrimary, containerClass } from '@/lib/styles';
import type { Order } from '@/lib/types';

type SnapCallbacks = {
  onSuccess?: () => void;
  onPending?: () => void;
  onError?: () => void;
  onClose?: () => void;
};

declare global {
  interface Window {
    snap?: {
      pay: (token: string, options: SnapCallbacks) => void;
      embed?: (token: string, options: SnapCallbacks & { embedId: string }) => void;
      hide?: () => void;
    };
  }
}

const SNAP_CONTAINER_ID = 'snap-container';

function loadSnapScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('Window tidak tersedia.'));
  if (window.snap) return Promise.resolve();
  const existing = document.querySelector<HTMLScriptElement>('script[data-midtrans-snap="1"]');
  if (existing) {
    return new Promise<void>((resolve, reject) => {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Gagal memuat Snap.')), { once: true });
    });
  }
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = MIDTRANS_SNAP_JS;
    script.setAttribute('data-client-key', MIDTRANS_CLIENT_KEY);
    script.setAttribute('data-midtrans-snap', '1');
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Gagal memuat Midtrans Snap. Periksa koneksi.'));
    document.head.appendChild(script);
  });
}

export function PaymentView({ orderId }: { orderId: string }) {
  const router = useRouter();
  const midtransReady = isMidtransPublicConfigured();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [remaining, setRemaining] = useState<number | null>(null);
  const [snapToken, setSnapToken] = useState<string | null>(null);
  const [embedError, setEmbedError] = useState('');
  const pollRef = useRef<number | null>(null);

  const refreshOrder = useCallback(async () => {
    const data = await getOrder(orderId);
    if (!data) {
      setLoadError(`Nomor pesanan ${orderId} tidak ditemukan atau bukan milik akun ini.`);
      return null;
    }
    setOrder(data);
    if (data.status === 'dibayar') router.replace(`/pesanan/${orderId}/berhasil`);
    return data;
  }, [orderId, router]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getOrder(orderId)
      .then((data) => {
        if (!active) return;
        if (!data) {
          setLoadError(`Nomor pesanan ${orderId} tidak ditemukan atau bukan milik akun ini.`);
          return;
        }
        if (data.status === 'dibayar') {
          router.replace(`/pesanan/${orderId}/berhasil`);
          return;
        }
        setOrder(data);
      })
      .catch((caught) => {
        if (active) setLoadError(caught instanceof Error ? caught.message : 'Pesanan gagal dimuat.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderId, router]);

  useEffect(() => {
    if (!order) return;
    const tick = () => setRemaining(remainingPaymentMs(order));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [order]);

  const stopPolling = () => {
    if (pollRef.current !== null) window.clearInterval(pollRef.current);
    pollRef.current = null;
  };

  useEffect(() => () => stopPolling(), []);

  const handleSync = useCallback(
    async (silent = false) => {
      if (!silent) {
        setBusy(true);
        setNotice('');
      }
      try {
        const result = await syncPaymentStatus(orderId);
        if (result === 'dibayar') {
          router.push(`/pesanan/${orderId}/berhasil`);
          return;
        }
        await refreshOrder();
        if (!silent) {
          if (result === 'kedaluwarsa') setNotice('Batas waktu pembayaran sudah lewat.');
          else if (result === 'gagal') setNotice('Pembayaran dibatalkan atau gagal.');
          else setNotice('Pembayaran belum diterima. Selesaikan pembayaran di Midtrans, lalu cek lagi.');
        }
      } catch (caught) {
        if (!silent) setNotice(caught instanceof Error ? caught.message : 'Status pembayaran gagal diperiksa.');
      } finally {
        if (!silent) setBusy(false);
      }
    },
    [orderId, refreshOrder, router],
  );

  const startPolling = useCallback(() => {
    stopPolling();
    let tries = 0;
    pollRef.current = window.setInterval(() => {
      tries += 1;
      // Percobaan pertama tampilkan hasilnya; sisanya diam agar tidak berkedip.
      void handleSync(tries > 1);
      if (tries >= 24) stopPolling(); // ~2 menit
    }, 5000);
  }, [handleSync]);

  useEffect(() => {
    if (!snapToken) return;
    let cancelled = false;
    const callbacks: SnapCallbacks = {
      onSuccess: () => {
        void handleSync(false);
        startPolling();
      },
      onPending: () => {
        setNotice('Pembayaran sedang diproses. Jika sudah membayar, klik “Cek Status Pembayaran”.');
        startPolling();
      },
      onError: () => {
        setNotice('Pembayaran gagal atau dibatalkan. Kamu bisa coba lagi.');
      },
      onClose: () => {
        setNotice('Pembayaran ditutup. Jika sudah membayar, klik “Cek Status Pembayaran”.');
        startPolling();
      },
    };

    void loadSnapScript()
      .then(() => {
        if (cancelled) return;
        if (!window.snap) throw new Error('Midtrans Snap belum siap.');
        if (typeof window.snap.embed === 'function') {
          window.snap.embed(snapToken, { embedId: SNAP_CONTAINER_ID, ...callbacks });
        } else {
          // Snap.js lama belum mendukung mode embed.
          window.snap.pay(snapToken, callbacks);
        }
      })
      .catch((caught) => {
        if (cancelled) return;
        const message = caught instanceof Error ? caught.message : 'Gagal menampilkan pembayaran Midtrans.';
        setEmbedError(message);
        // Fallback: buka sebagai popup agar pembayaran tetap bisa dilanjutkan.
        try {
          window.snap?.pay?.(snapToken, callbacks);
          setNotice('Mode embed gagal dimuat; pembayaran dibuka sebagai popup.');
        } catch {
          setNotice(message);
        }
      });

    return () => {
      // Jangan panggil snap.hide() di sini: React dev (StrictMode) menjalankan
      // effect dua kali, dan hide() bisa mengosongkan container sebelum render ulang.
      cancelled = true;
    };
  }, [snapToken, handleSync, startPolling]);

  const openPayment = async () => {
    if (!order) return;
    if (!midtransReady) {
      setNotice('Midtrans belum dikonfigurasi. Isi NEXT_PUBLIC_MIDTRANS_CLIENT_KEY di environment.');
      return;
    }
    setBusy(true);
    setNotice('');
    setEmbedError('');
    try {
      const { token } = await createMidtransPayment(order.id);
      // Simpan token ke state agar tombol "Cek Status Pembayaran" langsung aktif.
      await refreshOrder();
      await loadSnapScript();
      if (!window.snap) throw new Error('Midtrans Snap belum siap.');
      // Efek di atas yang akan merender Snap Embedded ke dalam container.
      setSnapToken(token);
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : 'Gagal membuka pembayaran Midtrans.');
    } finally {
      setBusy(false);
    }
  };

  const closePayment = () => {
    try {
      window.snap?.hide?.();
    } catch {
      // Abaikan bila belum ada instance Snap yang aktif.
    }
    setSnapToken(null);
    setNotice('Pembayaran ditutup. Klik “Bayar Sekarang” untuk membuka lagi.');
    startPolling();
  };

  if (loading) {
    return <div className={`${containerClass} py-16 text-sm text-ink-muted`}>Memuat pembayaran...</div>;
  }

  if (!order) {
    return (
      <div className={`${containerClass} py-20`}>
        <div className="mx-auto max-w-lg rounded-xl border border-ink/10 bg-cream-100 p-10 text-center">
          <AlertCircle size={36} className="mx-auto text-terracotta" />
          <h1 className="mt-5 font-serif text-2xl">Pesanan tidak ditemukan</h1>
          <p className="mt-3 text-sm text-ink-muted">{loadError}</p>
          <Link href="/pesanan" className={`${btnPrimary} mt-6 inline-flex`}>
            Lihat Pesanan Saya
          </Link>
        </div>
      </div>
    );
  }

  const totals = totalsFromOrder(order);
  const expired =
    order.status === 'kedaluwarsa' ||
    (order.status === 'menunggu_pembayaran' && remaining !== null && remaining <= 0);

  return (
    <div className={containerClass}>
      <div className="py-10">
        <Breadcrumb items={[{ label: 'Checkout', href: '/checkout' }, { label: 'Pembayaran' }]} />
      </div>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl">Bayar Pesanan</h1>
          <p className="mt-2 text-sm text-ink-muted">Selesaikan pembayaran untuk pesanan {order.id}.</p>
        </div>
        <div className="w-full max-w-xl">
          <Stepper active={2} note="SANDBOX" />
        </div>
      </div>

      <div className="mb-8 flex flex-wrap items-center gap-3 rounded-lg border border-terracotta/30 bg-terracotta/5 p-4">
        <AlertCircle size={18} className="shrink-0 text-terracotta" />
        <p className="flex-1 text-xs text-terracotta-dark sm:text-sm">
          <strong>Mode sandbox Midtrans.</strong> Gunakan metode/nomor uji Midtrans (tanpa uang nyata).
          Nominal tagihan otomatis sesuai total pesanan.
        </p>
      </div>

      {!midtransReady && (
        <div className="mb-8 flex flex-wrap items-center gap-3 rounded-lg border border-ink/15 bg-cream-100 p-4">
          <AlertCircle size={18} className="shrink-0 text-ink-muted" />
          <p className="flex-1 text-xs text-ink-soft sm:text-sm">
            <strong>Midtrans belum dikonfigurasi.</strong> Isi <code>NEXT_PUBLIC_MIDTRANS_CLIENT_KEY</code>{' '}
            dan <code>MIDTRANS_SERVER_KEY</code> di environment, lalu muat ulang halaman.
          </p>
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-6">
          <section className="rounded-lg border border-ink/10 bg-cream-100 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-ink-muted">Nomor Pesanan</p>
                <p className="font-serif text-xl">{order.id}</p>
              </div>
              <span
                className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                  expired
                    ? 'border-ink/15 bg-cream-200 text-ink-muted'
                    : 'border-terracotta/30 bg-terracotta/10 text-terracotta'
                }`}
              >
                {order.status === 'dibayar' ? 'Dibayar' : expired ? 'Kedaluwarsa' : 'Menunggu Pembayaran'}
              </span>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-t border-ink/10 pt-5 text-xs">
              <div>
                <p className="text-ink-muted">Tanggal Pesanan</p>
                <p className="mt-1">{formatDateTime(order.createdAt)}</p>
              </div>
              <div>
                <p className="text-ink-muted">Batas Pembayaran</p>
                <p className={`mt-1 flex items-center gap-1.5 ${expired ? 'text-terracotta' : ''}`}>
                  <Clock3 size={13} /> {remaining === null ? '—' : formatCountdown(remaining)}
                </p>
              </div>
              <div>
                <p className="text-ink-muted">Total Tagihan</p>
                <p className="mt-1 font-semibold text-terracotta">{formatRupiah(order.total)}</p>
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-ink/10 p-6">
            <h2 className="font-serif text-xl">Bayar dengan Midtrans</h2>
            <p className="mt-2 text-sm text-ink-soft">
              Pilih QRIS, Virtual Account, e-wallet, atau metode lain yang tersedia. Pembayaran tampil
              langsung di halaman ini dan nominalnya sudah otomatis:{' '}
              <strong>{formatRupiah(order.total)}</strong>.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              {!snapToken ? (
                <button
                  type="button"
                  onClick={() => void openPayment()}
                  disabled={busy || expired || !midtransReady}
                  className={btnPrimary}
                >
                  {busy ? <Loader2 size={16} className="animate-spin" /> : <CreditCard size={16} />}
                  {busy ? 'Memproses...' : 'Bayar Sekarang'}
                </button>
              ) : (
                <button type="button" onClick={closePayment} className={btnOutline}>
                  <X size={16} /> Tutup Pembayaran
                </button>
              )}
              <button
                type="button"
                onClick={() => void handleSync(false)}
                disabled={busy || !order.paymentToken}
                className={btnOutline}
              >
                <RefreshCw size={16} /> Cek Status Pembayaran
              </button>
            </div>

            {expired && (
              <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-terracotta">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                Batas waktu pembayaran sudah lewat. Pesanan ini tidak bisa dibayar lagi.
              </p>
            )}
            {notice && !expired && (
              <p role="status" className="mt-4 flex items-start gap-2 text-sm text-ink-soft">
                <AlertCircle size={16} className="mt-0.5 shrink-0 text-terracotta" /> {notice}
              </p>
            )}
            {embedError && (
              <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-terracotta">
                <AlertCircle size={16} className="mt-0.5 shrink-0" /> {embedError}
              </p>
            )}

            {snapToken && (
              <div className="mt-6 rounded-lg border border-ink/10 bg-white p-2 sm:p-3">
                <div
                  id={SNAP_CONTAINER_ID}
                  className="mx-auto min-h-[560px] w-full max-w-[430px]"
                />
              </div>
            )}

            <div className="mt-7 border-t border-ink/10 pt-5">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">Cara bayar (sandbox)</h3>
              <ol className="space-y-3 text-sm text-ink-soft">
                {[
                  `Klik "Bayar Sekarang" lalu pilih QRIS atau Virtual Account di halaman ini.`,
                  'Nominal tagihan akan muncul otomatis sesuai total pesanan.',
                  'Selesaikan pembayaran lewat simulator/sandbox Midtrans.',
                  'Setelah selesai, status akan diperbarui otomatis (atau klik "Cek Status Pembayaran").',
                ].map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-cream-200 text-xs font-medium">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-28 lg:h-fit">
          <div className="rounded-lg border border-ink/10 bg-cream-100 p-6">
            <OrderSummary totals={totals} courierName={order.courier} />
            <div className="mt-6 border-t border-ink/10 pt-6">
              <h3 className="mb-3 font-serif text-lg">Alamat Pengiriman</h3>
              <p className="flex gap-2 text-xs leading-relaxed text-ink-soft">
                <MapPin size={15} className="mt-0.5 shrink-0 text-terracotta" />
                <span>
                  <strong className="text-ink">{order.customer.name}</strong>
                  <br />
                  {order.customer.address}
                  <br />
                  {order.customer.courierNote && <em>Catatan: {order.customer.courierNote}</em>}
                </span>
              </p>
              <p className="mt-4 text-xs text-ink-muted">Pengiriman: {order.courier}</p>
            </div>
            <div className="mt-6 border-t border-ink/10 pt-6">
              <h3 className="mb-3 font-serif text-lg">Item Pesanan</h3>
              <div className="space-y-3">
                {order.items.map((item) => {
                  const product = getProduct(item.productId, products);
                  if (!product) return null;
                  return (
                    <div key={`${item.productId}-${item.color}-${item.size}`} className="flex items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden bg-cream-200">
                        <Image src={product.images[0]} alt={product.name} fill sizes="48px" className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs">{product.name}</p>
                        <p className="text-xs text-ink-muted">{item.color} · {item.size} · {item.qty}pcs</p>
                      </div>
                      <p className="text-xs tabular-nums">{formatRupiah(product.price * item.qty)}</p>
                    </div>
                  );
                })}
              </div>
            </div>
            <p className="mt-6 flex items-center gap-2 text-xs text-ink-muted">
              <ShieldCheck size={14} className="text-terracotta" /> Status pembayaran diverifikasi lewat server Midtrans.
            </p>
          </div>
          <Link href="/keranjang" className={`${btnOutline} mt-3 w-full`}>
            Kembali ke Keranjang
          </Link>
        </aside>
      </div>
    </div>
  );
}

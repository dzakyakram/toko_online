'use client';

import { AlertCircle, Check, Clock3, Copy, Loader2, MapPin, ShieldCheck } from 'lucide-react';
import Image from '@/components/safe-image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { checkPayment, getOrder } from '@/app/actions/orders';
import { Breadcrumb } from '@/components/breadcrumb';
import { OrderSummary } from '@/components/order-summary';
import { QrDemo } from '@/components/qr-demo';
import { Stepper } from '@/components/stepper';
import { useToast } from '@/components/toast-provider';
import { products } from '@/data/products';

import { formatCountdown, formatDate, formatDateTime, formatRupiah } from '@/lib/format';
import { remainingPaymentMs } from '@/lib/orders';
import { getProduct, totalsFromOrder } from '@/lib/pricing';
import { btnOutline, btnPrimary, containerClass } from '@/lib/styles';
import type { Order } from '@/lib/types';

const VA_NUMBER = '80777 0000 0000 0000';

export function PaymentView({ orderId }: { orderId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [checking, setChecking] = useState(false);
  const [notice, setNotice] = useState('');
  const [remaining, setRemaining] = useState<number | null>(null);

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

  const isQris = order.paymentMethod === 'qris';
  const totals = totalsFromOrder(order);
  const expired =
    order.status === 'kedaluwarsa' ||
    (order.status === 'menunggu_pembayaran' && remaining !== null && remaining <= 0);

  const handleCheck = async () => {
    if (expired) {
      setNotice('Batas waktu pembayaran sudah lewat. Pesanan ini tidak bisa dibayar lagi.');
      return;
    }
    setChecking(true);
    setNotice('');
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 700));
      const result = await checkPayment(orderId);
      if (result === 'lunas') {
        router.push(`/pesanan/${orderId}/berhasil`);
        return;
      }
      if (result === 'belum') {
        setNotice('Belum ada pembayaran diterima. Lanjutkan langkah di bawah, lalu cek lagi.');
      } else {
        setNotice('Pesanan tidak ditemukan.');
      }
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : 'Status pembayaran gagal diperiksa.');
    } finally {
      setChecking(false);
    }
  };

  const copyVa = async () => {
    try {
      await navigator.clipboard.writeText(VA_NUMBER.replace(/\s/g, ''));
      toast('Nomor VA berhasil disalin');
    } catch {
      toast('Salin nomor VA secara manual');
    }
  };

  return (
    <div className={containerClass}>
      <div className="py-10">
        <Breadcrumb
          items={[
            { label: 'Checkout', href: '/checkout' },
            { label: 'Pembayaran' },
          ]}
        />
      </div>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl">
            {isQris ? 'Bayar dengan QRIS' : 'Transfer Virtual Account BCA'}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Selesaikan pembayaran simulasi untuk pesanan {order.id}.
          </p>
        </div>
        <div className="w-full max-w-xl">
          <Stepper active={2} simulation />
        </div>
      </div>

      <div className="mb-8 flex flex-wrap items-center gap-3 rounded-lg border border-terracotta/30 bg-terracotta/5 p-4">
        <AlertCircle size={18} className="shrink-0 text-terracotta" />
        <p className="flex-1 text-xs text-terracotta-dark sm:text-sm">
          <strong>Ini adalah simulasi.</strong> Tidak ada uang nyata yang ditransfer. Gunakan tombol
          &ldquo;Cek Status Pembayaran&rdquo; untuk mensimulasikan konfirmasi.
        </p>
      </div>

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
                <p className="text-ink-muted">Metode</p>
                <p className="mt-1">{isQris ? 'QRIS' : 'Virtual Account BCA'}</p>
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-ink/10 p-6">
            {isQris ? (
              <>
                <h2 className="font-serif text-xl">Scan QRIS di bawah ini</h2>
                <p className="mt-2 text-xs text-ink-muted">Gunakan aplikasi pembayaran apa pun. Kode ini hanya contoh.</p>
                <div className="mt-6">
                  <QrDemo />
                </div>
                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-soft">Nama Merchant</dt>
                    <dd>KARSA Studio</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-soft">Referensi</dt>
                    <dd className="font-mono text-xs">{order.id}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-soft">Total Pembayaran</dt>
                    <dd className="font-serif text-lg text-terracotta">{formatRupiah(order.total)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-soft">Masa Berlaku</dt>
                    <dd>30 menit</dd>
                  </div>
                </dl>
                <div className="mt-7">
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
                    Cara Pembayaran
                  </h3>
                  <ol className="space-y-3 text-sm text-ink-soft">
                    {[
                      'Buka aplikasi pembayaran pada ponselmu.',
                      'Pilih menu Scan QR dan arahkan ke kode contoh di atas.',
                      'Tekan tombol Cek Status Pembayaran di halaman ini untuk menyelesaikan simulasi.',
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
              </>
            ) : (
              <>
                <h2 className="font-serif text-xl">Nomor Virtual Account BCA</h2>
                <p className="mt-2 text-xs text-ink-muted">Nomor berikut adalah contoh untuk simulasi.</p>
                <div className="mt-6 rounded-lg border border-dashed border-ink/25 bg-cream-100 p-5">
                  <p className="text-xs uppercase tracking-[0.14em] text-ink-muted">No. Virtual Account</p>
                  <p className="mt-2 font-mono text-xl tracking-wider sm:text-2xl">{VA_NUMBER}</p>
                  <button type="button" onClick={() => void copyVa()} className="mt-4 inline-flex items-center gap-2 text-xs text-terracotta hover:underline">
                    <Copy size={14} /> Salin Nomor VA
                  </button>
                </div>
                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-soft">Nama Penerima</dt>
                    <dd>PT Karsa Studio</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-soft">Total Pembayaran</dt>
                    <dd className="font-serif text-lg text-terracotta">{formatRupiah(order.total)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-soft">Batas Waktu</dt>
                    <dd>{formatDate(order.createdAt)} · sisa {remaining === null ? '—' : formatCountdown(remaining)}</dd>
                  </div>
                </dl>
                <div className="mt-7">
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
                    Cara Pembayaran
                  </h3>
                  <ol className="space-y-3 text-sm text-ink-soft">
                    {[
                      'Buka aplikasi BCA Mobile atau Internet Banking BCA.',
                      'Pilih Transfer → Virtual Account dan masukkan nomor di atas.',
                      'Masukkan jumlah sesuai total tagihan, lalu konfirmasi.',
                      'Tekan Cek Status Pembayaran di halaman ini untuk menyelesaikan simulasi.',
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
              </>
            )}
          </section>

          <section className="rounded-lg border border-ink/10 bg-cream-100 p-6">
            {expired && (
              <p role="alert" className="mb-4 flex items-start gap-2 text-sm text-terracotta">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                Batas waktu pembayaran sudah lewat. Pesanan ini tidak bisa dibayar lagi.
              </p>
            )}
            {notice && !expired && (
              <p role="status" className="mb-4 flex items-start gap-2 text-sm text-terracotta">
                <AlertCircle size={16} className="mt-0.5 shrink-0" /> {notice}
              </p>
            )}
            <button
              type="button"
              onClick={() => void handleCheck()}
              disabled={checking || expired}
              className={`${btnPrimary} w-full sm:w-auto`}
            >
              {checking ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
              {checking ? 'Memeriksa Status...' : 'Cek Status Pembayaran'}
            </button>
            <p className="mt-3 text-xs text-ink-muted">
              {expired
                ? 'Batas waktu pembayaran sudah habis, jadi tombol konfirmasi dinonaktifkan.'
                : 'Simulasi pembayaran: klik Cek Status dua kali. Klik pertama belum dibayar, klik kedua lunas.'}
            </p>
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
              <ShieldCheck size={14} className="text-terracotta" /> Pesanan tersimpan di akunmu dan dilindungi RLS.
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

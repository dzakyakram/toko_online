'use client';

import { Check, Mail, MapPin, PackageCheck, ShoppingBag, Truck } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getOrder } from '@/app/actions/orders';
import { Breadcrumb } from '@/components/breadcrumb';
import { SplitHeading } from '@/components/split-heading';
import { Stepper } from '@/components/stepper';
import { formatDateTime, formatRupiah } from '@/lib/format';
import { channelFromOrderMethod, MIDTRANS_CHANNEL_LABELS } from '@/lib/midtrans/methods';
import { btnOutline, btnPrimary, containerClass } from '@/lib/styles';
import type { Order } from '@/lib/types';

export function SuccessView({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getOrder(orderId)
      .then((data) => {
        if (!active) return;
        if (!data || data.status !== 'dibayar') {
          router.replace(`/pembayaran/${orderId}`);
          return;
        }
        setOrder(data);
      })
      .catch(() => {
        if (active) router.replace(`/pembayaran/${orderId}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderId, router]);

  if (loading || !order || order.status !== 'dibayar') {
    return <div className={`${containerClass} py-16 text-sm text-ink-muted`}>Mengecek status pembayaran...</div>;
  }

  const channel = channelFromOrderMethod(order.paymentMethod);
  const methodLabel = channel
    ? MIDTRANS_CHANNEL_LABELS[channel]
    : order.paymentMethod === 'va_bca' ? 'Virtual Account BCA' : 'Midtrans';
  const firstName = order.customer.name.trim().split(/\s+/)[0] || 'Pelanggan KARSA';

  return (
    <div className={containerClass}>
      <div className="py-10">
        <Breadcrumb
          items={[
            { label: 'Pembayaran', href: `/pembayaran/${orderId}` },
            { label: 'Pesanan Berhasil' },
          ]}
        />
      </div>

      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs uppercase tracking-[0.24em] text-terracotta">Pembayaran Berhasil</p>
          <SplitHeading as="h1" className="font-serif text-3xl sm:text-4xl">{`Terima kasih, ${firstName}`}</SplitHeading>
          <p className="mt-3 text-sm text-ink-soft">
            Pesanan {order.id} dibuat pada {formatDateTime(order.createdAt)}.
          </p>
        </div>
        <div className="w-full max-w-xl">
          <Stepper active={3} />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="rounded-xl border border-terracotta/25 bg-terracotta/5 p-8 text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-full bg-terracotta text-white">
              <Check size={30} />
            </div>
            <h2 className="mt-5 font-serif text-2xl">Pembayaran dikonfirmasi</h2>
            <p className="mt-2 text-sm text-ink-soft">
              Pesananmu sedang disiapkan oleh studio. Kami akan mengirim kabar melalui email dan
              WhatsApp.
            </p>
            <p className="mt-4 inline-block rounded-full bg-cream-50 px-4 py-1.5 text-xs text-terracotta">
              Pembayaran diproses lewat Midtrans (mode sandbox untuk demo tugas).
            </p>
          </section>

          <section className="rounded-lg border border-ink/10 p-6">
            <h2 className="mb-5 font-serif text-xl">Konfirmasi Pembayaran</h2>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              {[
                ['Metode Pembayaran', methodLabel],
                ['Waktu Bayar', order.paidAt ? formatDateTime(order.paidAt) : '-'],
                ['Referensi Pembayaran', order.paymentRef ?? '-'],
                ['Total Dibayar', formatRupiah(order.total)],
                ['Nomor Pesanan', order.id],
                ['Status', 'Dibayar'],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-ink-muted">{label}</dt>
                  <dd className="mt-1 font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-lg border border-ink/10 p-6">
            <h2 className="mb-6 font-serif text-xl">Status Pesanan</h2>
            <div className="grid gap-6 sm:grid-cols-3">
              {[
                { icon: Check, label: 'Dikonfirmasi', note: 'Pembayaran diterima', active: true },
                { icon: PackageCheck, label: 'Disiapkan', note: 'Menunggu penjahit studio', active: false },
                { icon: Truck, label: 'Dikirim', note: 'Menunggu kurir', active: false },
              ].map(({ icon: Icon, label, note, active }) => (
                <div key={label} className="flex items-start gap-3">
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-full ${
                      active ? 'bg-terracotta text-white' : 'bg-cream-200 text-ink-muted'
                    }`}
                  >
                    <Icon size={17} />
                  </span>
                  <div>
                    <p className={`text-sm font-medium ${active ? 'text-terracotta' : 'text-ink-muted'}`}>{label}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">{note}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-28 lg:h-fit">
          <div className="rounded-lg border border-ink/10 bg-cream-100 p-6">
            <h2 className="mb-4 font-serif text-xl">Alamat & Pengiriman</h2>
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
            <div className="mt-5 border-t border-ink/10 pt-5 text-xs">
              <p className="flex justify-between gap-3">
                <span className="text-ink-muted">Kurir</span>
                <span>{order.courier}</span>
              </p>
              <p className="mt-2 flex justify-between gap-3">
                <span className="text-ink-muted">Ongkir</span>
                <span>{order.shippingCost === 0 ? 'Gratis' : formatRupiah(order.shippingCost)}</span>
              </p>
              <p className="mt-2 flex justify-between gap-3">
                <span className="text-ink-muted">Total</span>
                <span className="font-medium">{formatRupiah(order.total)}</span>
              </p>
            </div>
            <p className="mt-5 flex gap-2 border-t border-ink/10 pt-5 text-xs text-ink-muted">
              <Mail size={15} className="mt-0.5 shrink-0 text-terracotta" />
              Email konfirmasi (simulasi): {order.customer.email}
            </p>
          </div>
          <Link href="/pesanan" className={`${btnPrimary} w-full`}>
            Lihat Pesanan
          </Link>
          <Link href="/katalog" className={`${btnOutline} w-full`}>
            <ShoppingBag size={16} /> Lanjut Belanja
          </Link>
        </aside>
      </div>
    </div>
  );
}

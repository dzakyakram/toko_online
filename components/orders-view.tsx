'use client';

import { ArrowRight, Package } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { listOrders } from '@/app/actions/orders';
import { Breadcrumb } from '@/components/breadcrumb';
import { SplitHeading } from '@/components/split-heading';
import { formatDateTime, formatRupiah } from '@/lib/format';
import { isOrderExpired } from '@/lib/orders';
import { btnPrimary, containerClass } from '@/lib/styles';
import type { Order } from '@/lib/types';

export function OrdersView() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    listOrders()
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch((caught) => {
        if (!active) return;
        setError(caught instanceof Error ? caught.message : 'Pesanan gagal dimuat.');
        setOrders([]);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className={containerClass}>
      <div className="py-10">
        <Breadcrumb items={[{ label: 'Pesanan Saya' }]} />
      </div>
      <SplitHeading as="h1" className="font-serif text-3xl sm:text-4xl">Pesanan Saya</SplitHeading>
      <p className="mt-2 text-sm text-ink-muted">Riwayat pesanan yang terhubung dengan akunmu.</p>

      {error && (
        <p role="alert" className="mt-6 rounded-lg border border-terracotta/30 bg-terracotta/5 p-4 text-sm text-terracotta">
          {error}
        </p>
      )}

      {orders === null ? (
        <div className="mt-10 text-sm text-ink-muted">Memuat pesanan...</div>
      ) : orders.length === 0 ? (
        <div className="mt-10 flex min-h-[360px] flex-col items-center justify-center rounded-xl border border-dashed border-ink/20 text-center">
          <Package size={36} strokeWidth={1.5} className="text-terracotta" />
          <h2 className="mt-5 font-serif text-2xl">Belum ada pesanan</h2>
          <p className="mt-2 text-sm text-ink-muted">Pesananmu akan muncul di sini setelah checkout.</p>
          <Link href="/katalog" className={`${btnPrimary} mt-6`}>Mulai Belanja</Link>
        </div>
      ) : (
        <div className="mt-10 space-y-4">
          {orders.map((order) => {
            const paid = order.status === 'dibayar';
            const expired = order.status === 'kedaluwarsa' || isOrderExpired(order);
            return (
              <article key={order.id} className="flex flex-wrap items-center gap-4 rounded-lg border border-ink/10 p-5">
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-lg">{order.id}</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {formatDateTime(order.createdAt)} · {order.items.length} jenis item
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-serif text-lg">{formatRupiah(order.total)}</p>
                  <p className={`text-xs ${paid ? 'text-terracotta' : 'text-ink-muted'}`}>
                    {paid ? 'Dibayar' : expired ? 'Kedaluwarsa' : 'Menunggu Pembayaran'}
                  </p>
                </div>
                <Link
                  href={paid ? `/pesanan/${order.id}/berhasil` : `/pembayaran/${order.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-4 py-2 text-xs hover:border-terracotta"
                >
                  Lihat Detail <ArrowRight size={14} />
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

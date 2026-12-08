import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { mapMidtransStatus, midtransTimeToIso, verifyMidtransSignature, fetchMidtransStatus, type MidtransStatus } from '@/lib/midtrans/server';

export const dynamic = 'force-dynamic';

function logNotify(message: string, detail?: Record<string, unknown>) {
  console.log(`[midtrans-notify] ${message}`, detail ? JSON.stringify(detail) : '');
}

/**
 * Webhook notifikasi Midtrans.
 * Alur: verifikasi signature SHA512 (Signature Secret Key, fallback Server Key) →
 * bila signature tidak cocok, verifikasi otoritatif via Status API → cocokkan
 * nominal dengan total order → terapkan status lewat RPC `apply_payment_result`
 * (service role, idempoten).
 */
export async function POST(request: Request) {
  let payload: MidtransStatus;
  try {
    payload = (await request.json()) as MidtransStatus;
  } catch {
    logNotify('payload tidak valid');
    return NextResponse.json({ error: 'Payload tidak valid.' }, { status: 400 });
  }

  logNotify('diterima', {
    order_id: payload.order_id,
    transaction_status: payload.transaction_status,
    status_code: payload.status_code,
    gross_amount: payload.gross_amount,
  });

  const required = ['order_id', 'status_code', 'gross_amount', 'signature_key', 'transaction_status'] as const;
  for (const key of required) {
    if (!payload[key]) {
      logNotify(`field ${key} kosong`, { order_id: payload.order_id });
      return NextResponse.json({ error: `Field ${key} wajib.` }, { status: 400 });
    }
  }

  let signatureValid = false;
  try {
    signatureValid = verifyMidtransSignature(payload);
  } catch (caught) {
    logNotify('gagal verifikasi konfigurasi', { error: caught instanceof Error ? caught.message : String(caught) });
    return NextResponse.json(
      { error: caught instanceof Error ? caught.message : 'Konfigurasi Midtrans salah.' },
      { status: 500 },
    );
  }

  // Notifikasi asli Midtrans kini ditandatangani dengan "Signature Secret Key"
  // yang terpisah dari Server Key. Bila signature tidak cocok (mis. secret belum
  // diisi), verifikasi otoritatif lewat Status API memakai Server Key.
  let status = payload;
  if (!signatureValid) {
    logNotify('signature tidak cocok, verifikasi via status API', { order_id: payload.order_id });
    try {
      status = await fetchMidtransStatus(payload.order_id);
    } catch (caught) {
      logNotify('gagal verifikasi status', {
        order_id: payload.order_id,
        error: caught instanceof Error ? caught.message : String(caught),
      });
      return NextResponse.json(
        { error: caught instanceof Error ? caught.message : 'Gagal memverifikasi status transaksi.' },
        { status: 500 },
      );
    }
  }

  const mapped = mapMidtransStatus(status);
  if (mapped === 'pending' || mapped === 'gagal') {
    // Tidak ada perubahan status; Midtrans tetap menerima notifikasi.
    logNotify('tanpa perubahan status', { order_id: payload.order_id, mapped });
    return NextResponse.json({ received: true, status: mapped });
  }

  const gross = Math.round(Number(status.gross_amount));
  if (!Number.isFinite(gross) || gross < 0) {
    logNotify('nominal tidak valid', { order_id: payload.order_id, gross_amount: status.gross_amount });
    return NextResponse.json({ error: 'Nominal tidak valid.' }, { status: 400 });
  }

  try {
    const admin = createSupabaseAdminClient();
    const { data: order, error: orderError } = await admin
      .from('orders')
      .select('id,total')
      .eq('id', payload.order_id)
      .maybeSingle();
    if (orderError) {
      logNotify('gagal membaca order', { order_id: payload.order_id, error: orderError.message });
      return NextResponse.json({ error: orderError.message }, { status: 500 });
    }
    if (!order) {
      logNotify('order tidak ditemukan', { order_id: payload.order_id });
      return NextResponse.json({ error: 'Order tidak ditemukan.' }, { status: 404 });
    }
    if (Number(order.total) !== gross) {
      logNotify('nominal tidak cocok', { order_id: payload.order_id, total: order.total, gross });
      return NextResponse.json({ error: 'Nominal tidak cocok dengan total pesanan.' }, { status: 400 });
    }

    const { error } = await admin.rpc('apply_payment_result', {
      p_order_id: payload.order_id,
      p_status: mapped,
      p_payment_ref: status.transaction_id ?? null,
      p_paid_at: midtransTimeToIso(status.settlement_time ?? status.transaction_time),
      p_expected_total: gross,
    });
    if (error) {
      logNotify('rpc gagal', { order_id: payload.order_id, error: error.message });
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  } catch (caught) {
    logNotify('error tak terduga', {
      order_id: payload.order_id,
      error: caught instanceof Error ? caught.message : String(caught),
    });
    return NextResponse.json(
      { error: caught instanceof Error ? caught.message : 'Gagal memproses notifikasi.' },
      { status: 500 },
    );
  }

  logNotify('status diterapkan', { order_id: payload.order_id, mapped });
  return NextResponse.json({ received: true, status: mapped });
}

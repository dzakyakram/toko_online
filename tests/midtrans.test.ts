import { describe, expect, it } from 'vitest';
import {
  MIDTRANS_ENABLED_PAYMENTS,
  channelFromPaymentType,
  channelFromOrderMethod,
  isMidtransPaymentChannel,
} from '@/lib/midtrans/methods';
import { mapMidtransStatus, midtransTimeToIso } from '@/lib/midtrans/server';

describe('mapMidtransStatus', () => {
  it('menandai settlement dan capture yang diterima sebagai dibayar', () => {
    expect(mapMidtransStatus({ transaction_status: 'settlement' })).toBe('dibayar');
    expect(mapMidtransStatus({ transaction_status: 'capture', fraud_status: 'accept' })).toBe('dibayar');
  });

  it('menahan capture yang masih challenge sebagai pending', () => {
    expect(mapMidtransStatus({ transaction_status: 'capture', fraud_status: 'challenge' })).toBe('pending');
    expect(mapMidtransStatus({ transaction_status: 'pending' })).toBe('pending');
  });

  it('memetakan expire ke kedaluwarsa dan pembatalan ke gagal', () => {
    expect(mapMidtransStatus({ transaction_status: 'expire' })).toBe('kedaluwarsa');
    expect(mapMidtransStatus({ transaction_status: 'cancel' })).toBe('gagal');
    expect(mapMidtransStatus({ transaction_status: 'deny' })).toBe('gagal');
    expect(mapMidtransStatus({ transaction_status: 'failure' })).toBe('gagal');
  });

  it('menganggap status tak dikenal sebagai pending agar tidak salah melunasi', () => {
    expect(mapMidtransStatus({ transaction_status: 'unknown' })).toBe('pending');
  });
});

describe('midtransTimeToIso', () => {
  it('mengubah waktu WIB Midtrans ke UTC dengan benar', () => {
    expect(midtransTimeToIso('2026-12-07 21:24:05')).toBe('2026-12-07T14:24:05.000Z');
  });

  it('menghormati offset yang sudah ada dan menolak nilai kosong', () => {
    expect(midtransTimeToIso('2026-12-07T21:24:05+07:00')).toBe('2026-12-07T14:24:05.000Z');
    expect(midtransTimeToIso(null)).toBeNull();
    expect(midtransTimeToIso('bukan-tanggal')).toBeNull();
  });
});

describe('channel pembayaran Midtrans', () => {
  it('hanya menerima channel qris dan va', () => {
    expect(isMidtransPaymentChannel('qris')).toBe(true);
    expect(isMidtransPaymentChannel('va')).toBe(true);
    expect(isMidtransPaymentChannel('kartu')).toBe(false);
    expect(isMidtransPaymentChannel('cod')).toBe(false);
  });

  it('memetakan pilihan checkout tanpa mengunci pesanan Midtrans lama', () => {
    expect(channelFromOrderMethod('qris')).toBe('qris');
    expect(channelFromOrderMethod('va_lain')).toBe('va');
    expect(channelFromOrderMethod('midtrans')).toBeNull();
  });

  it('membatasi enabled_payments agar kartu/COD/e-wallet tidak muncul', () => {
    expect(MIDTRANS_ENABLED_PAYMENTS.qris).toEqual(['other_qris']);
    expect(MIDTRANS_ENABLED_PAYMENTS.va).toEqual(['bank_transfer']);
  });

  it('memetakan payment_type Midtrans ke channel yang dipilih', () => {
    expect(channelFromPaymentType('qris')).toBe('qris');
    expect(channelFromPaymentType('bank_transfer')).toBe('va');
    expect(channelFromPaymentType('echannel')).toBe('va');
    expect(channelFromPaymentType('gopay')).toBeNull();
  });
});

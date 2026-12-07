import { describe, expect, it } from 'vitest';
import { mapMidtransStatus } from '@/lib/midtrans/server';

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

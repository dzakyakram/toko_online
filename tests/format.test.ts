import { describe, expect, it } from 'vitest';
import { formatCountdown, formatDate, formatDateTime, formatRupiah } from '@/lib/format';

describe('formatRupiah', () => {
  it('memakai titik sebagai pemisah ribuan', () => {
    expect(formatRupiah(738000)).toBe('Rp 738.000');
    expect(formatRupiah(0)).toBe('Rp 0');
    expect(formatRupiah(1250000)).toBe('Rp 1.250.000');
  });

  it('membulatkan nilai desimal', () => {
    expect(formatRupiah(1999.6)).toBe('Rp 2.000');
  });
});

describe('formatCountdown', () => {
  it('menampilkan 00:00 bila waktu habis', () => {
    expect(formatCountdown(0)).toBe('00:00');
    expect(formatCountdown(-500)).toBe('00:00');
  });

  it('format menit:detik untuk di bawah satu jam', () => {
    expect(formatCountdown(90_000)).toBe('01:30');
    expect(formatCountdown(30 * 60 * 1000)).toBe('30:00');
  });

  it('format jam:menit:detik untuk batas VA 24 jam', () => {
    expect(formatCountdown(24 * 3600 * 1000)).toBe('24:00:00');
    expect(formatCountdown(3_700_000)).toBe('01:01:40');
  });
});

describe('tanggal WIB', () => {
  it('formatDate memakai zona Asia/Jakarta', () => {
    // 23:30 UTC tanggal 23 = 06:30 WIB tanggal 24
    expect(formatDate('2026-11-23T23:30:00Z')).toBe('24 November 2026');
  });

  it('formatDateTime diakhiri WIB', () => {
    expect(formatDateTime('2026-11-24T07:32:00Z')).toMatch(/^24 November 2026, 14:32 WIB$/);
  });
});

/** Format seluruh nilai uang di aplikasi dengan satu fungsi yang sama. */
export function formatRupiah(value: number): string {
  return `Rp ${new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(Math.round(value))}`;
}

/** Tanggal dalam WIB, misalnya "24 November 2026". */
export function formatDate(input: string | Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(input));
}

/** Tanggal dan jam dalam WIB, misalnya "24 November 2026, 14.32 WIB". */
export function formatDateTime(input: string | Date): string {
  const date = new Date(input);
  const tanggal = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
  const jam = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
  return `${tanggal}, ${jam.replace('.', ':')} WIB`;
}

/** Sisa waktu hitung mundur dari waktu dibuat (30 menit batas bayar). */
export function formatCountdown(ms: number): string {
  if (ms <= 0) return '00:00';
  const total = Math.floor(ms / 1000);
  const jam = Math.floor(total / 3600);
  const menit = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const detik = String(total % 60).padStart(2, '0');
  return jam > 0 ? `${String(jam).padStart(2, '0')}:${menit}:${detik}` : `${menit}:${detik}`;
}

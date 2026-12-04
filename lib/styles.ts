export const containerClass = 'mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10';

/**
 * Sistem tombol KARSA.
 * - btnBase: ukuran (tinggi min. 52px), tipografi, bentuk pill, animasi hover/tekan.
 * - Ikon panah (ArrowRight) bergeser halus saat hover; semua ikon dalam tombol berukuran 18px.
 * - btnSm: varian ringkas (tinggi min. 40px) untuk aksi sekunder di kartu/daftar.
 */
const btnBase =
  'group relative inline-flex min-h-[52px] select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-8 py-3.5 text-[13px] font-semibold uppercase leading-none tracking-[0.1em] ' +
  'transition-all duration-300 ease-out active:translate-y-0 active:scale-[0.98] ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-terracotta ' +
  'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none ' +
  '[&>svg]:size-[18px] [&>svg]:shrink-0 [&>.lucide-arrow-right]:transition-transform [&>.lucide-arrow-right]:duration-300 group-hover:[&>.lucide-arrow-right]:translate-x-1';

const btnSmBase =
  'group inline-flex min-h-[40px] select-none items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-semibold tracking-[0.04em] ' +
  'transition-all duration-200 ease-out active:scale-[0.98] ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta ' +
  'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40 [&>svg]:size-4 [&>svg]:shrink-0';

export const btnPrimary =
  `${btnBase} bg-ink text-cream-50 shadow-[0_12px_28px_-14px_rgba(34,32,29,0.7)] hover:-translate-y-0.5 hover:bg-terracotta hover:shadow-[0_16px_32px_-14px_rgba(177,91,61,0.75)]`;

export const btnOutline =
  `${btnBase} border border-ink/30 bg-transparent text-ink hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-cream-50 hover:shadow-[0_12px_28px_-14px_rgba(34,32,29,0.6)]`;

export const btnTerracotta =
  `${btnBase} bg-terracotta text-white shadow-[0_12px_28px_-14px_rgba(177,91,61,0.8)] hover:-translate-y-0.5 hover:bg-terracotta-dark`;

export const btnSmPrimary = `${btnSmBase} bg-ink text-cream-50 hover:bg-terracotta`;

export const btnSmOutline = `${btnSmBase} border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-cream-50`;

export const inputClass =
  'w-full rounded-full border border-ink/15 bg-white px-5 py-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-terracotta focus:outline-none focus:ring-1 focus:ring-terracotta';

export const labelClass = 'mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft';

export const sectionTitle = 'font-serif text-3xl leading-tight text-ink sm:text-4xl';

export const textareaClass =
  'w-full rounded-2xl border border-ink/15 bg-white px-5 py-3.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-terracotta focus:outline-none focus:ring-1 focus:ring-terracotta';

import { Leaf, PackageCheck, Scissors, ShieldCheck, Truck } from 'lucide-react';

const items = [
  {
    icon: Truck,
    title: 'Kirim Cepat',
    description: 'Dikemas dalam 1 hari kerja dari studio kami.',
  },
  {
    icon: PackageCheck,
    title: 'Tukar 7 Hari',
    description: 'Bisa ditukar bila ukuran tidak sesuai.',
  },
  {
    icon: Scissors,
    title: 'Penjahit Lokal',
    description: 'Dikerjakan oleh penjahit kecil di Indonesia.',
  },
];

export function Guarantees({ variant = 'default' }: { variant?: 'default' | 'brand' }) {
  if (variant === 'brand') {
    const brandItems = [
      { icon: Scissors, title: 'Jahitan Tailor', description: 'Potongan presisi dengan sentuhan tangan.' },
      { icon: Leaf, title: 'Pewarnaan Ramah Lingkungan', description: 'Zat warna nabati dengan limbah minimal.' },
      { icon: ShieldCheck, title: 'Kualitas Tersertifikasi', description: 'Serat pilihan yang diuji ketahanannya.' },
    ];
    return (
      <div className="grid gap-8 sm:grid-cols-3">
        {brandItems.map(({ icon: Icon, title, description }) => (
          <div key={title} className="text-center">
            <Icon size={26} strokeWidth={1.5} className="mx-auto mb-3 text-terracotta" />
            <p className="font-serif text-lg">{title}</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">{description}</p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-6 border-y border-ink/10 py-8 sm:grid-cols-3">
      {items.map(({ icon: Icon, title, description }) => (
        <div key={title} className="flex items-start gap-3">
          <Icon size={22} strokeWidth={1.5} className="mt-0.5 shrink-0 text-terracotta" />
          <div>
            <p className="text-sm font-medium">{title}</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">{description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

import { Clock3, MapPin, Navigation, Star } from 'lucide-react';
import { SplitHeading } from '@/components/split-heading';
import { STUDIO_ADDRESS, STUDIO_MAP_POINT } from '@/lib/constants';
import { btnOutline, btnPrimary, containerClass, sectionTitle } from '@/lib/styles';

/** Seksi "Kunjungi Studio": dipakai di Beranda dan Tentang Kami. */
export function StudioVisit({ background = 'bg-cream-100' }: { background?: string }) {
  return (
    <section className={`${background} py-16 lg:py-24`}>
      <div className={containerClass}>
        <div className="mb-10">
          <p className="mb-3 text-xs uppercase tracking-[0.24em] text-terracotta">Datang berkunjung</p>
          <SplitHeading className={sectionTitle}>Kunjungi Studio</SplitHeading>
        </div>
        <div className="grid overflow-hidden rounded-xl border border-ink/10 bg-cream-50 lg:grid-cols-2">
          <div className="flex flex-col justify-center gap-6 p-8 lg:p-12">
            <div>
              <h3 className="font-serif text-2xl">Studio KARSA Medan</h3>
              <p className="mt-4 flex gap-3 text-sm text-ink-soft">
                <MapPin size={18} className="mt-0.5 shrink-0 text-terracotta" />
                {STUDIO_ADDRESS}
              </p>
              <p className="mt-3 flex gap-3 text-sm text-ink-soft">
                <Clock3 size={18} className="mt-0.5 shrink-0 text-terracotta" />
                Selasa–Sabtu, 10.00–18.00 WIB · Minggu, 12.00–16.00 WIB
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href="https://wa.me/6282181472950?text=Halo%20KARSA%2C%20saya%20ingin%20reservasi%20kunjungan%20studio."
                target="_blank"
                rel="noreferrer"
                className={btnPrimary}
              >
                Reservasi Kunjungan
              </a>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${STUDIO_MAP_POINT}`}
                target="_blank"
                rel="noreferrer"
                className={btnOutline}
              >
                <Navigation size={16} /> Petunjuk Arah
              </a>
            </div>
            <p className="flex items-center gap-2 text-xs text-ink-muted">
              <Star size={14} className="fill-terracotta text-terracotta" /> 4.9 dari 218 kunjungan
            </p>
          </div>
          <div className="relative min-h-[320px] bg-cream-200">
            <iframe
              title="Peta lokasi Studio KARSA di Medan"
              src={`https://www.google.com/maps?q=${STUDIO_MAP_POINT}&z=16&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full border-0"
              allowFullScreen
            />
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${STUDIO_MAP_POINT}`}
              target="_blank"
              rel="noreferrer"
              className="absolute bottom-4 left-4 rounded-full bg-cream-50/95 px-4 py-2.5 text-xs tracking-wide shadow-sm hover:text-terracotta"
            >
              Buka di Google Maps ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

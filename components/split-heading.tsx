'use client';

import { useLayoutEffect, useRef, type ElementType } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';

type Props = {
  children: string;
  /** Baris kedua bergaya aksen (miring, terakota). */
  accent?: string;
  as?: ElementType;
  className?: string;
  /** Jeda antar kata (detik). */
  stagger?: number;
};

const Words = ({ text, className = '' }: { text: string; className?: string }) => (
  <>
    {text.split(' ').map((word, i, arr) => (
      <span key={`${word}-${i}`} className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom">
        <span data-word className={`inline-block will-change-transform ${className}`}>
          {word}
          {i < arr.length - 1 ? '\u00A0' : ''}
        </span>
      </span>
    ))}
  </>
);

/** Judul yang muncul per kata saat di-scroll (GSAP + ScrollTrigger). */
export function SplitHeading({ children, accent, as: Tag = 'h2', className = '', stagger = 0.07 }: Props) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = el.querySelectorAll('[data-word]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduce) return; // teks tetap terlihat apa adanya

    // Teks terlihat secara default; baru disembunyikan di sini tepat sebelum animasi.
    const tween = gsap.fromTo(
      words,
      { yPercent: 112, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.9, ease: 'power4.out', stagger, paused: true },
    );
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      once: true,
      onEnter: () => tween.play(),
    });
    // Pengaman: bila trigger tidak terpanggil, judul yang sudah di layar (atau terlewat) tetap dimunculkan.
    const failsafe = window.setTimeout(() => {
      if (el.getBoundingClientRect().top < window.innerHeight) tween.play();
    }, 1500);

    return () => {
      window.clearTimeout(failsafe);
      trigger.kill();
      tween.kill();
      gsap.set(words, { clearProps: 'all' });
    };
  }, [children, accent, stagger]);

  return (
    <Tag ref={ref} className={className} aria-label={accent ? `${children} ${accent}` : children}>
      <span aria-hidden="true">
        <Words text={children} />
        {accent && (
          <>
            <br />
            <Words text={accent} className="italic text-terracotta" />
          </>
        )}
      </span>
    </Tag>
  );
}

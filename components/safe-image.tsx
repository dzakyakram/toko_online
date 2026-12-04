'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';

/** Next/Image dengan cadangan: bila foto gagal dimuat, area tetap tampil rapi (warna krem). */
export default function SafeImage(props: ImageProps) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-cream-200 to-cream-300" />;
  }
  // eslint-disable-next-line jsx-a11y/alt-text
  return <Image {...props} onError={() => setFailed(true)} />;
}

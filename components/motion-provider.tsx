'use client';

import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

/** Menghormati pengaturan "kurangi gerakan" pada perangkat pengguna. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

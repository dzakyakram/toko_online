'use client';

import { useEffect, useState } from 'react';

/**
 * Data Zustand berasal dari localStorage dan hanya tersedia setelah mount.
 * Hook ini mencegah mismatch antara render server dan render klien pertama.
 */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

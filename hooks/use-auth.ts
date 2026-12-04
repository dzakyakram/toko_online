'use client';

import { useContext } from 'react';
import { AuthContextValue } from '@/components/auth-provider';

/** Hook auth dari AuthProvider. Dipakai semua komponen yang butuh sesi pengguna. */
export function useAuth() {
  const value = useContext(AuthContextValue);
  if (!value) throw new Error('useAuth harus dipakai di dalam AuthProvider.');
  return value;
}

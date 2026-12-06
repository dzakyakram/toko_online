'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from '@/lib/supabase/config';

let browserClient: SupabaseClient | null = null;

/** Klien untuk komponen klien. Null bila ENV belum diisi, supaya halaman publik tetap tampil. */
export function getBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!browserClient) {
    // Tautan auth (recovery) ditukar secara eksplisit di /auth/callback.
    // Kalau dibiarkan true, supabase-js menukar `code` sekali lagi di sini
    // sehingga PKCE verifier sudah habis dan muncul "code verifier not found".
    browserClient = createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { detectSessionInUrl: false },
    });
  }
  return browserClient;
}

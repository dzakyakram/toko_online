'use client';

import { createBrowserClient } from '@supabase/ssr';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from '@/lib/supabase/config';

let browserClient: SupabaseClient | null = null;
let passwordResetClient: SupabaseClient | null = null;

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

/**
 * Klien khusus untuk meminta email reset kata sandi.
 *
 * Supabase Free hanya memakai template email bawaan (mengedit template butuh
 * custom SMTP atau Pro). Template bawaan memakai {{ .ConfirmationURL }}, dan
 * PKCE membuat tautannya terikat cookie browser asal. Dengan implicit flow,
 * tautan membawa token di fragment URL sehingga tetap bisa dibuka di
 * perangkat lain. Sesi tetap disimpan oleh klien utama setelah callback.
 */
export function getPasswordResetClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!passwordResetClient) {
    passwordResetClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        autoRefreshToken: false,
        detectSessionInUrl: false,
        flowType: 'implicit',
        persistSession: false,
      },
    });
  }
  return passwordResetClient;
}

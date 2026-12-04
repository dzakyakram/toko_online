import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { requireSupabaseConfig } from '@/lib/supabase/config';

/** Klien untuk Server Component dan Server Action. Cookie sesi diurus Supabase SSR. */
export function createSupabaseServerClient() {
  const { url, key } = requireSupabaseConfig();
  const cookieStore = cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Dipanggil dari Server Component: tidak bisa menulis cookie.
          // Middleware yang menyegarkan sesi.
        }
      },
    },
  });
}

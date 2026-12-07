import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL } from '@/lib/supabase/config';

const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? '';

/**
 * Klien server-only dengan service role key. Dipakai khusus untuk webhook
 * pembayaran (tanpa sesi user). Jangan pernah import ke client component.
 */
export function createSupabaseAdminClient() {
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    throw new Error(
      'Supabase admin belum dikonfigurasi. Isi SUPABASE_SERVICE_ROLE_KEY (server-only) di .env.local.',
    );
  }
  return createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from '@/lib/supabase/config';

const PROTECTED_PREFIXES = ['/checkout', '/pembayaran', '/pesanan', '/akun'];
const AUTH_PAGES = ['/masuk', '/daftar'];

function matches(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function redirectToLogin(request: NextRequest, error?: string) {
  const url = request.nextUrl.clone();
  const next = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  const params = new URLSearchParams();
  params.set('next', next);
  if (error) params.set('error', error);
  url.pathname = '/masuk';
  url.search = params.toString();
  return NextResponse.redirect(url);
}

/**
 * Hanya memeriksa sesi pada rute terproteksi dan halaman auth.
 * Halaman publik tidak melakukan request ke Supabase saat ENV belum diisi.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { pathname } = request.nextUrl;
  const needsAuth = PROTECTED_PREFIXES.some((prefix) => matches(pathname, prefix));
  const isAuthPage = AUTH_PAGES.includes(pathname);

  if (!needsAuth && !isAuthPage) return response;

  if (!isSupabaseConfigured) {
    return needsAuth ? redirectToLogin(request, 'konfigurasi') : response;
  }

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // getUser() memverifikasi token ke server, bukan hanya membaca cookie.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (needsAuth && !user) return redirectToLogin(request);

  if (isAuthPage && user) {
    const url = request.nextUrl.clone();
    const next = request.nextUrl.searchParams.get('next');
    const safeNext = next?.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : null;
    if (safeNext) {
      const target = new URL(safeNext, request.url);
      url.pathname = target.pathname;
      url.search = target.search;
    } else {
      url.pathname = '/akun';
      url.search = '';
    }
    return NextResponse.redirect(url);
  }

  return response;
}

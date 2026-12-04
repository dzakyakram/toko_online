'use client';

import type { User } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getAccountData, mergeGuestCart, saveCart, saveWishlist } from '@/app/actions/account';
import { DEMO_ACCOUNT } from '@/lib/constants';
import { getBrowserClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { signInSchema, signUpSchema } from '@/lib/validation';
import type { AccountData, Address, CartItem, Profile } from '@/lib/types';
import { useCartStore } from '@/store/cart';
import { useWishlistStore } from '@/store/wishlist';

type SignUpInput = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

type AuthValue = {
  user: User | null;
  profile: Profile | null;
  addresses: Address[];
  loading: boolean;
  configured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  signInDemo: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshAccount: () => Promise<void>;
};

export const AuthContextValue = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const appliedUserRef = useRef<string | null>(null);
  const skipSyncRef = useRef(false);
  const syncBlockedRef = useRef(false);
  const authTransitionRef = useRef(false);
  const userId = user?.id ?? null;

  const applyAccount = useCallback((data: AccountData | null) => {
    // Perubahan dari database tidak boleh memicu penulisan balik yang sama.
    skipSyncRef.current = true;
    try {
      if (!data) {
        setProfile(null);
        setAddresses([]);
        return;
      }
      setProfile(data.profile);
      setAddresses(data.addresses);
      syncBlockedRef.current = false;
      useCartStore.getState().setItems(data.cart);
      useWishlistStore.getState().setProductIds(data.wishlist);
    } finally {
      skipSyncRef.current = false;
    }
  }, []);

  useEffect(() => {
    const supabase = getBrowserClient();
    if (!supabase) {
      setLoading(false);
      return;
    }
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (active) setUser(data.user ?? null);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setUser(session?.user ?? null);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const id = userId;
    appliedUserRef.current = id;
    if (!userId) {
      setProfile(null);
      setAddresses([]);
      setLoading(false);
      return;
    }
    // Saat login, mergeGuestCart menangani pemuatan akun agar keranjang tamu tidak tertimpa.
    if (authTransitionRef.current) return;
    let active = true;
    setLoading(true);
    getAccountData()
      .then((data) => {
        if (active && appliedUserRef.current === id) applyAccount(data);
      })
      .catch(() => {
        if (active && appliedUserRef.current === id) {
          applyAccount(null);
          syncBlockedRef.current = true;
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId, applyAccount]);

  // Keranjang & wishlist akun tersinkron ke database; tamu tetap memakai localStorage.
  useEffect(() => {
    if (!userId || loading) return;
    skipSyncRef.current = false;
    let cartTimer: ReturnType<typeof setTimeout> | undefined;
    let wishlistTimer: ReturnType<typeof setTimeout> | undefined;

    const unsubscribeCart = useCartStore.subscribe((state) => {
      if (skipSyncRef.current || syncBlockedRef.current) return;
      if (cartTimer) clearTimeout(cartTimer);
      cartTimer = setTimeout(() => {
        void saveCart(state.items).catch(() => undefined);
      }, 600);
    });
    const unsubscribeWishlist = useWishlistStore.subscribe((state) => {
      if (skipSyncRef.current || syncBlockedRef.current) return;
      if (wishlistTimer) clearTimeout(wishlistTimer);
      wishlistTimer = setTimeout(() => {
        void saveWishlist(state.productIds).catch(() => undefined);
      }, 600);
    });

    return () => {
      unsubscribeCart();
      unsubscribeWishlist();
      if (cartTimer) clearTimeout(cartTimer);
      if (wishlistTimer) clearTimeout(wishlistTimer);
    };
  }, [userId, loading]);

  const finishSignIn = useCallback(
    async (guestItems: CartItem[]) => {
      try {
        const data = await mergeGuestCart(guestItems);
        applyAccount(data);
      } catch {
        // Jangan biarkan keranjang tamu menimpa keranjang akun saat sinkron gagal.
        // Muat ulang data akun; bila tetap gagal, tahan auto-sync sampai refresh berhasil.
        try {
          const data = await getAccountData();
          applyAccount(data);
        } catch {
          syncBlockedRef.current = true;
        }
      } finally {
        authTransitionRef.current = false;
        setLoading(false);
      }
    },
    [applyAccount],
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      const parsed = signInSchema.parse({ email, password });
      const supabase = getBrowserClient();
      if (!supabase) throw new Error('Supabase belum dikonfigurasi. Isi file .env.local terlebih dahulu.');
      const guestItems = useCartStore.getState().items;
      authTransitionRef.current = true;
      try {
        const { error } = await supabase.auth.signInWithPassword(parsed);
        if (error) throw new Error('Email atau kata sandi salah.');
        await finishSignIn(guestItems);
      } catch (caught) {
        authTransitionRef.current = false;
        setLoading(false);
        throw caught;
      }
    },
    [finishSignIn],
  );

  const signInDemo = useCallback(async () => {
    await signIn(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password);
  }, [signIn]);

  const signUp = useCallback(
    async (input: SignUpInput) => {
      const parsed = signUpSchema.parse(input);
      const supabase = getBrowserClient();
      if (!supabase) throw new Error('Supabase belum dikonfigurasi. Isi file .env.local terlebih dahulu.');
      const guestItems = useCartStore.getState().items;
      authTransitionRef.current = true;
      try {
        const { data, error } = await supabase.auth.signUp({
          email: parsed.email,
          password: parsed.password,
          options: { data: { full_name: parsed.fullName, phone: parsed.phone } },
        });
        if (error) {
          if (/already registered|already exists|duplicate/i.test(error.message)) {
            throw new Error('Email sudah terdaftar. Silakan masuk.');
          }
          throw new Error(error.message);
        }
        if (!data.session) {
          throw new Error('Akun dibuat, tetapi verifikasi email masih aktif. Matikan Confirm email di Supabase atau cek email lalu masuk.');
        }
        await finishSignIn(guestItems);
      } catch (caught) {
        authTransitionRef.current = false;
        setLoading(false);
        throw caught;
      }
    },
    [finishSignIn],
  );

  const signOut = useCallback(async () => {
    const supabase = getBrowserClient();
    if (supabase) await supabase.auth.signOut();
    skipSyncRef.current = true;
    appliedUserRef.current = null;
    setUser(null);
    setProfile(null);
    setAddresses([]);
    useCartStore.getState().clearCart();
    useWishlistStore.getState().setProductIds([]);
    router.push('/');
  }, [router]);

  const refreshAccount = useCallback(async () => {
    const data = await getAccountData();
    applyAccount(data);
  }, [applyAccount]);

  const value = useMemo<AuthValue>(
    () => ({
      user,
      profile,
      addresses,
      loading,
      configured: isSupabaseConfigured,
      signIn,
      signUp,
      signInDemo,
      signOut,
      refreshAccount,
    }),
    [user, profile, addresses, loading, signIn, signUp, signInDemo, signOut, refreshAccount],
  );

  return <AuthContextValue.Provider value={value}>{children}</AuthContextValue.Provider>;
}

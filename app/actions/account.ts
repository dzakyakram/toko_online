'use server';

import { products } from '@/data/products';
import { getProduct } from '@/lib/pricing';
import { mapAddress, mapCartItem, mapProfile } from '@/lib/supabase/mappers';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { addressSchema, profileSchema } from '@/lib/validation';
import type { AccountData, CartItem } from '@/lib/types';

type AddressInput = {
  id?: string;
  label: string;
  recipient: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  postalCode: string;
  courierNote?: string;
  isPrimary?: boolean;
};

async function currentUser() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Sesi berakhir. Silakan masuk lagi.');
  return { supabase, user };
}

function cappedItems(items: CartItem[]): CartItem[] {
  const result: CartItem[] = [];
  for (const item of items) {
    const product = getProduct(item.productId, products);
    if (!product || item.qty < 1) continue;
    const stock =
      product.variants
        .find((variant) => variant.color === item.color)
        ?.sizes.find((entry) => entry.size === item.size)?.stock ?? 0;
    if (stock < 1) continue;
    result.push({ ...item, qty: Math.min(item.qty, stock) });
  }
  return result;
}

async function loadAccount(supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>, userId: string) {
  const [profileResult, addressResult, cartResult, wishlistResult] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase.from('addresses').select('*').eq('user_id', userId).order('is_primary', { ascending: false }).order('created_at', { ascending: true }),
    supabase.from('cart_items').select('*').eq('user_id', userId),
    supabase.from('wishlist_items').select('product_id').eq('user_id', userId),
  ]);

  if (profileResult.error) throw new Error(profileResult.error.message);
  if (addressResult.error) throw new Error(addressResult.error.message);
  if (cartResult.error) throw new Error(cartResult.error.message);
  if (wishlistResult.error) throw new Error(wishlistResult.error.message);

  const data: AccountData = {
    profile: mapProfile(profileResult.data),
    addresses: (addressResult.data ?? []).map(mapAddress),
    cart: (cartResult.data ?? []).map(mapCartItem),
    wishlist: (wishlistResult.data ?? []).map((row) => String(row.product_id)),
  };
  return data;
}

export async function getAccountData(): Promise<AccountData | null> {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return loadAccount(supabase, user.id);
}

/** Dipanggil sekali setelah login: gabung keranjang tamu ke keranjang akun. */
export async function mergeGuestCart(guestItems: CartItem[]): Promise<AccountData> {
  const { supabase, user } = await currentUser();
  const { data: existing, error } = await supabase.from('cart_items').select('*').eq('user_id', user.id);
  if (error) throw new Error(error.message);

  const totals = new Map<string, number>();
  for (const row of existing ?? []) {
    const item = mapCartItem(row);
    totals.set(`${item.productId}|${item.color}|${item.size}`, item.qty);
  }
  for (const item of cappedItems(guestItems)) {
    const key = `${item.productId}|${item.color}|${item.size}`;
    totals.set(key, (totals.get(key) ?? 0) + item.qty);
  }

  const rows = [...totals.entries()].map(([key, qty]) => {
    const [productId, color, size] = key.split('|');
    return { user_id: user.id, product_id: productId, color, size, qty };
  });

  if (rows.length > 0) {
    const { error: upsertError } = await supabase.from('cart_items').upsert(rows, {
      onConflict: 'user_id,product_id,color,size',
    });
    if (upsertError) throw new Error(upsertError.message);
  }

  return loadAccount(supabase, user.id);
}

export async function saveCart(items: CartItem[]): Promise<void> {
  const { supabase, user } = await currentUser();
  const clean = cappedItems(items);
  const keys = new Set(clean.map((item) => `${item.productId}|${item.color}|${item.size}`));

  const { data: existing, error: readError } = await supabase
    .from('cart_items')
    .select('*')
    .eq('user_id', user.id);
  if (readError) throw new Error(readError.message);

  const obsolete = (existing ?? [])
    .map(mapCartItem)
    .filter((item) => !keys.has(`${item.productId}|${item.color}|${item.size}`))
    .map((item) => `${item.productId}|${item.color}|${item.size}`);

  if (obsolete.length > 0) {
    for (const key of obsolete) {
      const [productId, color, size] = key.split('|');
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .eq('color', color)
        .eq('size', size);
      if (error) throw new Error(error.message);
    }
  }

  if (clean.length > 0) {
    const { error } = await supabase.from('cart_items').upsert(
      clean.map((item) => ({
        user_id: user.id,
        product_id: item.productId,
        color: item.color,
        size: item.size,
        qty: item.qty,
      })),
      { onConflict: 'user_id,product_id,color,size' },
    );
    if (error) throw new Error(error.message);
  }
}

export async function saveWishlist(productIds: string[]): Promise<void> {
  const { supabase, user } = await currentUser();
  const ids = [...new Set(productIds.filter((id) => products.some((product) => product.id === id)))];
  const { data: existing, error: readError } = await supabase
    .from('wishlist_items')
    .select('product_id')
    .eq('user_id', user.id);
  if (readError) throw new Error(readError.message);

  const obsolete = (existing ?? [])
    .map((row) => String(row.product_id))
    .filter((id) => !ids.includes(id));

  if (obsolete.length > 0) {
    const { error } = await supabase
      .from('wishlist_items')
      .delete()
      .eq('user_id', user.id)
      .in('product_id', obsolete);
    if (error) throw new Error(error.message);
  }

  if (ids.length > 0) {
    const { error } = await supabase.from('wishlist_items').upsert(
      ids.map((productId) => ({ user_id: user.id, product_id: productId })),
      { onConflict: 'user_id,product_id' },
    );
    if (error) throw new Error(error.message);
  }
}

export async function saveProfile(input: { fullName: string; phone: string }) {
  const parsed = profileSchema.parse(input);
  const { supabase, user } = await currentUser();
  const { data, error } = await supabase
    .from('profiles')
    .update({ full_name: parsed.fullName, phone: parsed.phone })
    .eq('id', user.id)
    .select('*')
    .maybeSingle();
  if (error) throw new Error(error.message);
  return mapProfile(data);
}

export async function changePassword(password: string): Promise<void> {
  if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    throw new Error('Kata sandi minimal 8 karakter dan memuat huruf serta angka.');
  }
  const { supabase } = await currentUser();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(error.message);
}

export async function saveAddress(input: AddressInput) {
  const parsed = addressSchema.parse(input);
  const { supabase, user } = await currentUser();

  if (parsed.isPrimary) {
    const { error } = await supabase
      .from('addresses')
      .update({ is_primary: false })
      .eq('user_id', user.id);
    if (error) throw new Error(error.message);
  }

  const payload = {
    user_id: user.id,
    label: parsed.label,
    recipient: parsed.recipient,
    phone: parsed.phone,
    street: parsed.street,
    city: parsed.city,
    province: parsed.province,
    postal_code: parsed.postalCode,
    courier_note: parsed.courierNote ?? null,
    is_primary: parsed.isPrimary ?? false,
  };

  const query = input.id
    ? supabase.from('addresses').update(payload).eq('id', input.id).eq('user_id', user.id).select('*').maybeSingle()
    : supabase.from('addresses').insert(payload).select('*').maybeSingle();

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  if (!data) throw new Error('Alamat tidak ditemukan.');
  return mapAddress(data);
}

export async function setPrimaryAddress(id: string) {
  const { supabase, user } = await currentUser();
  const reset = await supabase.from('addresses').update({ is_primary: false }).eq('user_id', user.id);
  if (reset.error) throw new Error(reset.error.message);
  const { error } = await supabase
    .from('addresses')
    .update({ is_primary: true })
    .eq('id', id)
    .eq('user_id', user.id);
  if (error) throw new Error(error.message);
}

export async function deleteAddress(id: string) {
  const { supabase, user } = await currentUser();
  const { data: target, error: readError } = await supabase
    .from('addresses')
    .select('is_primary')
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle();
  if (readError) throw new Error(readError.message);

  const { error } = await supabase.from('addresses').delete().eq('id', id).eq('user_id', user.id);
  if (error) throw new Error(error.message);

  if (target?.is_primary) {
    const { data: next, error: nextError } = await supabase
      .from('addresses')
      .select('id')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();
    if (nextError) throw new Error(nextError.message);
    if (next) {
      const { error: updateError } = await supabase
        .from('addresses')
        .update({ is_primary: true })
        .eq('id', next.id)
        .eq('user_id', user.id);
      if (updateError) throw new Error(updateError.message);
    }
  }
}

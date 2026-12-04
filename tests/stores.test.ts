import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { installLocalStorage } from './helpers';

type CartModule = typeof import('@/store/cart');
type WishlistModule = typeof import('@/store/wishlist');

let cart: CartModule;
let wishlist: WishlistModule;
const storage = installLocalStorage();

beforeAll(async () => {
  cart = await import('@/store/cart');
  wishlist = await import('@/store/wishlist');
});

beforeEach(() => {
  storage.clear();
  cart.useCartStore.setState({ items: [], voucher: undefined, note: undefined });
  wishlist.useWishlistStore.setState({ productIds: [] });
});

const item = { productId: 'p-001', color: 'Olive Grey', size: 'M', qty: 1 };

describe('store keranjang', () => {
  it('menambah item baru', () => {
    cart.useCartStore.getState().addItem(item);
    expect(cart.useCartStore.getState().items).toEqual([item]);
  });

  it('menggabungkan item dengan produk, warna, dan ukuran yang sama', () => {
    const { addItem } = cart.useCartStore.getState();
    addItem(item);
    addItem({ ...item, qty: 2 });
    expect(cart.useCartStore.getState().items).toHaveLength(1);
    expect(cart.useCartStore.getState().items[0].qty).toBe(3);
  });

  it('ukuran berbeda menjadi baris terpisah', () => {
    const { addItem } = cart.useCartStore.getState();
    addItem(item);
    addItem({ ...item, size: 'L' });
    expect(cart.useCartStore.getState().items).toHaveLength(2);
  });

  it('updateQty mengubah jumlah dan menghapus item bila jumlah 0', () => {
    const { addItem, updateQty } = cart.useCartStore.getState();
    addItem(item);
    const key = cart.cartItemKey(item);
    updateQty(key, 4);
    expect(cart.useCartStore.getState().items[0].qty).toBe(4);
    updateQty(key, 0);
    expect(cart.useCartStore.getState().items).toHaveLength(0);
  });

  it('removeItem menghapus baris yang dipilih saja', () => {
    const { addItem, removeItem } = cart.useCartStore.getState();
    addItem(item);
    addItem({ ...item, size: 'L' });
    removeItem(cart.cartItemKey(item));
    expect(cart.useCartStore.getState().items.map((i) => i.size)).toEqual(['L']);
  });

  it('voucher dapat dipasang dan dihapus', () => {
    cart.useCartStore.getState().setVoucher('KARSAFREESHIP');
    expect(cart.useCartStore.getState().voucher).toBe('KARSAFREESHIP');
    cart.useCartStore.getState().setVoucher(undefined);
    expect(cart.useCartStore.getState().voucher).toBeUndefined();
  });

  it('clearCart mengosongkan item, voucher, dan catatan', () => {
    const state = cart.useCartStore.getState();
    state.addItem(item);
    state.setVoucher('KARSA10');
    state.setNote('hadiah');
    cart.useCartStore.getState().clearCart();
    expect(cart.useCartStore.getState()).toMatchObject({ items: [], voucher: undefined, note: undefined });
  });

  it('data keranjang disimpan ke localStorage (bertahan setelah refresh)', () => {
    cart.useCartStore.getState().addItem(item);
    const saved = JSON.parse(storage.getItem('karsa-cart') ?? '{}');
    expect(saved.state.items).toHaveLength(1);
  });
});

describe('store wishlist', () => {
  it('toggle menambah lalu menghapus produk', () => {
    const { toggle } = wishlist.useWishlistStore.getState();
    toggle('p-001');
    expect(wishlist.useWishlistStore.getState().productIds).toEqual(['p-001']);
    toggle('p-001');
    expect(wishlist.useWishlistStore.getState().productIds).toEqual([]);
  });

  it('remove menghapus produk tertentu', () => {
    const { toggle, remove } = wishlist.useWishlistStore.getState();
    toggle('p-001');
    toggle('p-002');
    remove('p-001');
    expect(wishlist.useWishlistStore.getState().productIds).toEqual(['p-002']);
  });
});

'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem } from '@/lib/types';

export const cartItemKey = (item: CartItem) => `${item.productId}|${item.color}|${item.size}`;

type CartState = {
  items: CartItem[];
  voucher?: string;
  note?: string;
  addItem: (item: CartItem) => void;
  updateQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
  setVoucher: (code?: string) => void;
  setNote: (note: string) => void;
  setItems: (items: CartItem[]) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      voucher: undefined,
      note: undefined,
      addItem: (item) =>
        set((state) => {
          const key = cartItemKey(item);
          const existing = state.items.find((current) => cartItemKey(current) === key);
          if (existing) {
            return {
              items: state.items.map((current) =>
                cartItemKey(current) === key
                  ? { ...current, qty: current.qty + item.qty }
                  : current,
              ),
            };
          }
          return { items: [...state.items, item] };
        }),
      updateQty: (key, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((item) => cartItemKey(item) !== key)
              : state.items.map((item) => (cartItemKey(item) === key ? { ...item, qty } : item)),
        })),
      removeItem: (key) =>
        set((state) => ({
          items: state.items.filter((item) => cartItemKey(item) !== key),
        })),
      setVoucher: (code) => set({ voucher: code }),
      setNote: (note) => set({ note }),
      setItems: (items) => set({ items }),
      clearCart: () => set({ items: [], voucher: undefined, note: undefined }),
    }),
    { name: 'karsa-cart' },
  ),
);

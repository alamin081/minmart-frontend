/**
 * ============================================================
 * Cart Store — Client-side cart state management
 * ============================================================
 */

'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItemState {
  productId: number;
  variantId?: number;
  variantName?: string;
  quantity: number;
  name: string;
  /** Effective selling price (customer pays this) */
  price: number;
  /** Original / MRP price for strike-through display */
  compareAtPrice?: number;
  image?: string;
}

interface CartState {
  items: CartItemState[];
  isOpen: boolean;
}

interface CartActions {
  addItem: (item: CartItemState) => void;
  removeItem: (productId: number, variantId?: number) => void;
  updateQuantity: (productId: number, quantity: number, variantId?: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  setCartOpen: (open: boolean) => void;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState & CartActions>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (item) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.productId === item.productId && i.variantId === item.variantId
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === item.productId && i.variantId === item.variantId
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i,
              ),
            };
          }
          return { items: [...state.items, item] };
        }),

      removeItem: (productId, variantId) =>
        set((state) => ({
          items: state.items.filter(
            (i) =>
              !(
                i.productId === productId &&
                (variantId === undefined ? true : i.variantId === variantId)
              )
          ),
        })),

      updateQuantity: (productId, quantity, variantId) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId &&
            (variantId === undefined ? true : i.variantId === variantId)
              ? { ...i, quantity }
              : i,
          ),
        })),

      clearCart: () => set({ items: [] }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      setCartOpen: (open) => set({ isOpen: open }),

      getTotal: () => {
        return get().items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      },

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name: 'minmart-cart',
      version: 2, // Bumped version to invalidate old discount_price carts
      partialize: (state) => ({
        items: state.items,
      }),
    },
  ),
);

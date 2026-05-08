/**
 * ============================================================
 * Cart API — Items CRUD + Clear
 * ============================================================
 */

import apiClient from './client';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface CartItem {
  id: number;
  productId: number;
  quantity: number;
  product?: {
    id: number;
    name: string;
    price: string;
    discount_price: string;
    images: unknown[];
  };
}

export interface Cart {
  id: number;
  userId: number;
  items: CartItem[];
  totalAmount: number;
}

export interface AddCartItemRequest {
  productId: number;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

// ──────────────────────────────────────────────
// API Functions
// ──────────────────────────────────────────────

export const cartApi = {
  async get(): Promise<Cart> {
    const res = await apiClient.get('/cart');
    return res.data;
  },

  async addItem(data: AddCartItemRequest): Promise<CartItem> {
    const res = await apiClient.post('/cart/items', data);
    return res.data;
  },

  async updateItem(itemId: number, data: UpdateCartItemRequest): Promise<CartItem> {
    const res = await apiClient.patch(`/cart/items/${itemId}`, data);
    return res.data;
  },

  async removeItem(itemId: number): Promise<void> {
    await apiClient.delete(`/cart/items/${itemId}`);
  },

  async clear(): Promise<void> {
    await apiClient.delete('/cart');
  },
};

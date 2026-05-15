/**
 * Product types matching backend entities (Enterprise v3)
 */
import type { PaginationQuery } from './api.types';

// ─── Core Product ────────────────────────────────────────

export interface Product {
  id: number;
  name: string;
  slug?: string;
  description?: string;
  price: number;
  discount_price?: number;
  sku: string;
  category_id?: number;
  brand_id?: number;
  weight?: number;
  cost_price?: number;
  tax_id?: number;
  status: string;
  is_featured: boolean;
  average_rating: number;
  total_reviews: number;
  meta_title?: string;
  meta_description?: string;
  keywords?: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  category?: Category;
  brand?: Brand;
  images?: ProductImage[];
  inventory?: Inventory[];
  variants?: ProductVariant[];
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  logo_url?: string;
  description?: string;
  website?: string;
  is_active: boolean;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  name: string; // e.g., "1 KG", "5 KG"
  sku: string;
  barcode?: string;
  price: number;
  discount_price?: number;
  cost_price?: number;
  weight?: number;
  status: string;
  is_active: boolean;
  is_default: boolean;
  sort_order: number;
  attribute_values?: ProductVariantAttributeValue[];
}

export interface ProductVariantAttributeValue {
  id: number;
  variant_id: number;
  attribute_value_id: number;
  attribute_value?: ProductAttributeValue;
}

export interface ProductAttribute {
  id: number;
  name: string;
  display_name?: string;
  values?: ProductAttributeValue[];
}

export interface ProductAttributeValue {
  id: number;
  attribute_id: number;
  value: string;
}

// ─── Category ────────────────────────────────────────────

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  is_active: boolean;
  sort_order: number;
  parent_id?: number;
  parent?: Category;
  children?: Category[];
  products?: Product[];
  created_at: string;
  updated_at: string;
}

// ─── Product Image ───────────────────────────────────────

export interface ProductImage {
  id: number;
  product_id: number;
  variant_id?: number;
  image_url?: string;
  mime_type: string;
  sort_order: number;
  alt_text?: string;
  created_at: string;
}

// ─── Inventory ───────────────────────────────────────────

export interface Inventory {
  id: number;
  product_id?: number;
  variant_id?: number;
  warehouse_id?: number;
  store_id: number;
  stock: number;
  reserved_stock: number;
  low_stock_threshold: number;
  status: string;
  version: number;
  updated_at: string;
  product?: Product;
  variant?: ProductVariant;
}

// ─── Request DTOs ────────────────────────────────────────

export interface CreateProductRequest {
  name: string;
  slug?: string;
  description?: string;
  category_id?: number;
  brand_id?: number;
  is_featured?: boolean;
  status?: string;
  meta_title?: string;
  meta_description?: string;
  keywords?: string;
  // Simple product fields (required when no variants)
  sku?: string;
  price?: number;
  cost_price?: number;
  barcode?: string;
  // Variant product fields (when provided, root sku/price are omitted)
  variants?: CreateVariantRequest[];
}

export interface CreateVariantRequest {
  name: string; // "1 KG", "5 KG", "25 KG"
  sku: string;
  barcode?: string;
  price: number;
  discount_price?: number;
  cost_price?: number;
  weight?: number;
  is_default?: boolean;
  attribute_value_ids?: number[];
}

export interface UpdateProductRequest extends Partial<CreateProductRequest> {}

export interface ProductFilterQuery extends PaginationQuery {
  category_id?: number;
  min_price?: number;
  max_price?: number;
  min_rating?: number;
  in_stock?: string;
  is_featured?: string;
  status?: string;
}

export interface CreateCategoryRequest {
  name: string;
  slug?: string;
  description?: string;
  image_url?: string;
  parent_id?: number;
  sort_order?: number;
  is_active?: boolean;
}

export interface UpdateCategoryRequest extends Partial<CreateCategoryRequest> {}

export interface CreateInventoryRequest {
  product_id: number;
  store_id?: number;
  stock: number;
  low_stock_threshold?: number;
}

export interface UpdateInventoryRequest {
  stock?: number;
  reserved_stock?: number;
  status?: string;
}

// ─── Helpers ─────────────────────────────────────────────

export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

export function getStockStatus(inv?: Inventory | Inventory[]): StockStatus {
  const i = Array.isArray(inv) ? inv[0] : inv;
  if (!i) return 'OUT_OF_STOCK';
  const available = i.stock - i.reserved_stock;
  if (available <= 0) return 'OUT_OF_STOCK';
  if (available <= i.low_stock_threshold) return 'LOW_STOCK';
  return 'IN_STOCK';
}

export function getAvailableStock(inv?: Inventory | Inventory[]): number {
  const i = Array.isArray(inv) ? inv[0] : inv;
  if (!i) return 0;
  return Math.max(0, i.stock - i.reserved_stock);
}

export function getDiscountPercent(price: number, discountPrice?: number): number {
  if (!discountPrice || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}

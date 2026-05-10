/**
 * Product types matching backend entities
 */
import type { PaginationQuery } from './api.types';

export interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  discount_price?: number;
  sku: string;
  category_id?: number;
  weight?: number;
  status: string;
  is_featured: boolean;
  average_rating: number;
  total_reviews: number;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  category?: Category;
  images?: ProductImage[];
  inventory?: Inventory;
}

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
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id: number;
  product_id: number;
  image_url?: string;
  mime_type: string;
  created_at: string;
}

export interface Inventory {
  id: number;
  product_id: number;
  store_id: number;
  stock: number;
  reserved_stock: number;
  low_stock_threshold: number;
  status: string;
  version: number;
  updated_at: string;
  product?: Product;
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  discount_price?: number;
  sku: string;
  category_id?: number;
  weight?: number;
  is_featured?: boolean;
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

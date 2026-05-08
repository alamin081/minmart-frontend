/**
 * ============================================================
 * Product Types — Product domain types
 * ============================================================
 */

export interface ProductImage {
  id: number;
  image_data: {
    type: string;
    data: number[];
  };
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  discount_price: string;
  sku: string;
  images: ProductImage[];
  category_id?: number;
  weight?: number;
  status?: 'ACTIVE' | 'INACTIVE';
}

export interface ProductFilters {
  page?: number;
  limit?: number;
  search?: string;
  category_id?: number;
  status?: 'ACTIVE' | 'INACTIVE';
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  discount_price?: number;
  sku: string;
  category_id: number;
  weight?: number;
  status?: 'ACTIVE' | 'INACTIVE';
  image?: string;
}

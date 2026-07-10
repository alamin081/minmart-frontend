/**
 * Promo Banner Types — Shared type definitions for the Promo Banner module.
 */

export type PlacementZone = 'HERO_TOP' | 'HERO_BOTTOM' | 'MID_PAGE' | 'BOTTOM' | 'SIDEBAR';
export type BannerTargetType = 'collection' | 'category' | 'product' | 'external_url' | 'none';
export type BannerStatus = 'active' | 'inactive' | 'scheduled' | 'expired';
export type BulkAction = 'enable' | 'disable' | 'delete';

export const PLACEMENT_ZONE_LABELS: Record<PlacementZone, string> = {
  HERO_TOP: 'Hero Top',
  HERO_BOTTOM: 'Hero Bottom',
  MID_PAGE: 'Mid Page',
  BOTTOM: 'Bottom',
  SIDEBAR: 'Sidebar',
};

export const TARGET_TYPE_LABELS: Record<BannerTargetType, string> = {
  collection: 'Collection',
  category: 'Category',
  product: 'Product',
  external_url: 'External URL',
  none: 'None (Decorative)',
};

export const PLACEMENT_ZONES: PlacementZone[] = [
  'HERO_TOP', 'HERO_BOTTOM', 'MID_PAGE', 'BOTTOM', 'SIDEBAR',
];

export const TARGET_TYPES: BannerTargetType[] = [
  'collection', 'category', 'product', 'external_url', 'none',
];

export interface PromoBanner {
  id: number;
  heading?: string;
  sub_heading?: string;
  alt_text?: string;
  cta_text?: string;
  cta_color?: string;
  image_url?: string;
  mime_type?: string;
  file_size?: number;
  original_filename?: string;
  target_type: BannerTargetType;
  collection_id?: number;
  category_id?: number;
  product_id?: number;
  target_url?: string;
  placement_zone: PlacementZone;
  sort_order: number;
  is_active: boolean;
  start_at?: string;
  end_at?: string;
  created_by?: number;
  updated_by?: number;
  deleted_by?: number;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  // Resolved relations (from admin detail endpoint)
  collection?: { id: number; name: string };
  category?: { id: number; name: string };
  product?: { id: number; name: string };
}

export interface PromoBannerFormData {
  heading?: string;
  sub_heading?: string;
  alt_text?: string;
  cta_text?: string;
  cta_color?: string;
  target_type: BannerTargetType;
  collection_id?: number;
  category_id?: number;
  product_id?: number;
  target_url?: string;
  placement_zone: PlacementZone;
  sort_order?: number;
  is_active?: boolean;
  start_at?: string;
  end_at?: string;
}

export interface PromoBannerQueryParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  search?: string;
  placement_zone?: PlacementZone;
  status?: BannerStatus;
  target_type?: BannerTargetType;
  date_from?: string;
  date_to?: string;
}

export interface PaginatedBannerResponse {
  data: PromoBanner[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface BulkBannerActionRequest {
  ids: number[];
  action: BulkAction;
}

export interface ReorderBannersRequest {
  placement_zone: PlacementZone;
  items: { id: number; sort_order: number }[];
}

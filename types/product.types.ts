/**
 * Product types matching backend entities (Enterprise v3)
 * ============================================================
 * Updated for Phase 2: Unit System + compare_at_price
 */
import type { PaginationQuery } from './api.types';

// ─── Unit System ─────────────────────────────────────────

export enum UnitType {
  // Weight
  KG = 'kg',
  GM = 'gm',
  MG = 'mg',

  // Volume
  LTR = 'ltr',
  ML = 'ml',

  // Count
  PC = 'pc',
  DOZEN = 'dozen',
  PAIR = 'pair',

  // Packaging
  PACK = 'pack',
  BOX = 'box',
  BAG = 'bag',
  TRAY = 'tray',
  CARTON = 'carton',

  // Containers
  BOTTLE = 'bottle',
  CAN = 'can',
  JAR = 'jar',
  TUB = 'tub',

  // Small Packaging
  SACHET = 'sachet',
  POUCH = 'pouch',
  STRIP = 'strip',

  // Grouping
  BUNCH = 'bunch',
  BUNDLE = 'bundle',
  SET = 'set',
}

/** Human-readable display labels for each unit */
export const UNIT_LABELS: Record<UnitType, string> = {
  [UnitType.KG]: 'KG',
  [UnitType.GM]: 'GM',
  [UnitType.MG]: 'MG',
  [UnitType.LTR]: 'Ltr',
  [UnitType.ML]: 'ML',
  [UnitType.PC]: 'Pcs',
  [UnitType.DOZEN]: 'Dozen',
  [UnitType.PAIR]: 'Pair',
  [UnitType.PACK]: 'Pack',
  [UnitType.BOX]: 'Box',
  [UnitType.BAG]: 'Bag',
  [UnitType.TRAY]: 'Tray',
  [UnitType.CARTON]: 'Carton',
  [UnitType.BOTTLE]: 'Bottle',
  [UnitType.CAN]: 'Can',
  [UnitType.JAR]: 'Jar',
  [UnitType.TUB]: 'Tub',
  [UnitType.SACHET]: 'Sachet',
  [UnitType.POUCH]: 'Pouch',
  [UnitType.STRIP]: 'Strip',
  [UnitType.BUNCH]: 'Bunch',
  [UnitType.BUNDLE]: 'Bundle',
  [UnitType.SET]: 'Set',
};

/** Units that require integer quantities (no decimals allowed) */
export const INTEGER_ONLY_UNITS: UnitType[] = [
  UnitType.PC,
  UnitType.DOZEN,
  UnitType.PAIR,
  UnitType.PACK,
  UnitType.BOX,
  UnitType.BAG,
  UnitType.TRAY,
  UnitType.CARTON,
  UnitType.BOTTLE,
  UnitType.CAN,
  UnitType.JAR,
  UnitType.TUB,
  UnitType.SACHET,
  UnitType.POUCH,
  UnitType.STRIP,
  UnitType.BUNCH,
  UnitType.BUNDLE,
  UnitType.SET,
];

/** Grouped unit options for select dropdowns */
export const UNIT_GROUPS = [
  {
    label: 'Weight',
    units: [UnitType.KG, UnitType.GM, UnitType.MG],
  },
  {
    label: 'Volume',
    units: [UnitType.LTR, UnitType.ML],
  },
  {
    label: 'Count',
    units: [UnitType.PC, UnitType.DOZEN, UnitType.PAIR],
  },
  {
    label: 'Packaging',
    units: [UnitType.PACK, UnitType.BOX, UnitType.BAG, UnitType.TRAY, UnitType.CARTON],
  },
  {
    label: 'Containers',
    units: [UnitType.BOTTLE, UnitType.CAN, UnitType.JAR, UnitType.TUB],
  },
  {
    label: 'Small Pack',
    units: [UnitType.SACHET, UnitType.POUCH, UnitType.STRIP],
  },
  {
    label: 'Grouping',
    units: [UnitType.BUNCH, UnitType.BUNDLE, UnitType.SET],
  },
] as const;

// ─── Product Status ──────────────────────────────────────

export enum ProductStatus {
  ACTIVE = 'ACTIVE',
  DRAFT = 'DRAFT',
  ARCHIVED = 'ARCHIVED',
}

// ─── Product Tags ────────────────────────────────────────

export type ProductTagName =
  | 'organic'
  | 'new'
  | 'bestseller'
  | 'premium'
  | 'sale'
  | 'imported'
  | 'local'
  | 'featured'
  | 'seasonal';

export const ALLOWED_TAGS: ProductTagName[] = [
  'organic', 'new', 'bestseller', 'premium', 'sale',
  'imported', 'local', 'featured', 'seasonal',
];

// ─── Core Product ────────────────────────────────────────

export interface Product {
  id: number;
  name: string;
  slug?: string;
  description?: string;
  /** @deprecated Synced from default variant — read from variants instead */
  price: number;
  /** @deprecated Synced from default variant */
  discount_price?: number;
  /** @deprecated Synced from default variant */
  sku: string;
  category_id?: number;
  brand_id?: number;
  /** @deprecated Synced from default variant */
  weight?: number;
  /** @deprecated Synced from default variant */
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
  defaultVariant?: ProductVariant;
  /** Product tags (e.g., organic, new, bestseller) */
  tags?: { id: number; tag: string; created_at: string }[];

  // ─── Product Highlights ────────────────────────────────
  product_type?: string;
  model_name?: string;
  fragrance?: string;
  item_form?: string;
  key_features?: string;
  packaging_type?: string;
  material_type_free?: string;
  ingredients?: string;
  usage_instruction?: string;
  is_hypoallergenic?: boolean;
  // ─── Specifications ────────────────────────────────────
  country_of_origin?: string;
  shelf_life?: string;
  // ─── Manufacturer ──────────────────────────────────────
  manufacturer_name?: string;
  manufacturer_address?: string;
  // ─── Seller & Legal ────────────────────────────────────
  seller_name?: string;
  seller_address?: string;
  seller_license_no?: string;
  disclaimer?: string;
  customer_care_details?: string;
  // ─── Bangladesh Compliance ─────────────────────────────
  bsti_approved?: boolean;
  halal_certified?: boolean;
  vat_applicable?: boolean;
  made_in_bangladesh?: boolean;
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
  name: string;
  sku: string;
  barcode?: string;
  price: number;
  discount_price?: number;
  cost_price?: number;
  /** @deprecated Use quantity + unit instead */
  weight?: number;
  // ─── Unit System (New) ─────────────────
  quantity?: number;
  unit?: UnitType;
  compare_at_price?: number;
  // ───────────────────────────────────────
  status: string;
  is_active: boolean;
  is_default: boolean;
  sort_order: number;
  attribute_values?: ProductVariantAttributeValue[];
  created_at?: string;
  updated_at?: string;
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
  is_featured?: boolean;
  sort_order: number;
  parent_id?: number;
  parent?: Category;
  children?: Category[];
  products?: Product[];
  productCount?: number;
  /** Hierarchical path from API, e.g. "home/home-needs/bucket-tub" */
  path?: string;
  /** Tree depth level (1=root) from API */
  level?: number;

  // ─── Visibility Flags ──────────────────────────────────
  /** Show on the homepage categories grid */
  show_in_homepage?: boolean;
  /** Show in the site header navigation menu */
  show_in_menu?: boolean;

  // ─── UI Customization ─────────────────────────────────
  icon?: string;
  banner_image?: string;
  theme_color?: string;

  // ─── SEO ───────────────────────────────────────────────
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;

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
  // ─── Product Highlights ────────────────────────────────
  product_type?: string;
  model_name?: string;
  fragrance?: string;
  item_form?: string;
  key_features?: string;
  packaging_type?: string;
  material_type_free?: string;
  ingredients?: string;
  usage_instruction?: string;
  is_hypoallergenic?: boolean;
  // ─── Specifications ────────────────────────────────────
  country_of_origin?: string;
  shelf_life?: string;
  // ─── Manufacturer ──────────────────────────────────────
  manufacturer_name?: string;
  manufacturer_address?: string;
  // ─── Seller & Legal ────────────────────────────────────
  seller_name?: string;
  seller_address?: string;
  seller_license_no?: string;
  disclaimer?: string;
  customer_care_details?: string;
  // ─── Bangladesh Compliance ─────────────────────────────
  bsti_approved?: boolean;
  halal_certified?: boolean;
  vat_applicable?: boolean;
  made_in_bangladesh?: boolean;
  // Simple product fields (required when no variants)
  sku?: string;
  price?: number;
  cost_price?: number;
  barcode?: string;
  // Variant product fields (when provided, root sku/price are omitted)
  variants?: CreateVariantRequest[];
}

export interface CreateVariantRequest {
  name: string;
  sku: string;
  barcode?: string;
  price: number;
  discount_price?: number;
  cost_price?: number;
  weight?: number;
  // ─── Unit System (New) ─────────────────
  quantity?: number;
  unit?: UnitType;
  compare_at_price?: number;
  // ───────────────────────────────────────
  is_default?: boolean;
  is_active?: boolean;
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
  tags?: string;
}

export interface BulkActionRequest {
  ids: number[];
  action: 'activate' | 'deactivate' | 'delete';
}

export interface CreateCategoryRequest {
  name: string;
  slug?: string;
  description?: string;
  image_url?: string;
  parent_id?: number;
  sort_order?: number;
  is_active?: boolean;
  // ─── Visibility ────────────────────────────────────────
  is_featured?: boolean;
  show_in_homepage?: boolean;
  show_in_menu?: boolean;
  // ─── UI Customization ─────────────────────────────────
  icon?: string;
  banner_image?: string;
  theme_color?: string;
  // ─── SEO ───────────────────────────────────────────────
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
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

/**
 * Calculate discount percentage.
 * Works with both old (price > discount_price) and new (compare_at_price > price) models.
 */
export function getDiscountPercent(price: number, discountPrice?: number): number {
  if (!discountPrice || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}

/**
 * Calculate discount from compare_at_price (MRP) to selling price.
 * compare_at_price is the original/MRP, price is the selling price.
 */
export function getCompareDiscount(compareAtPrice?: number, sellingPrice?: number): number {
  if (!compareAtPrice || !sellingPrice || compareAtPrice <= sellingPrice) return 0;
  return Math.round(((compareAtPrice - sellingPrice) / compareAtPrice) * 100);
}

/**
 * Format variant display string from quantity + unit.
 * Falls back to variant name if quantity/unit not set.
 */
export function formatVariantUnit(variant: Pick<ProductVariant, 'quantity' | 'unit' | 'name'>): string {
  if (variant.quantity && variant.unit) {
    return `${variant.quantity} ${UNIT_LABELS[variant.unit] || variant.unit.toUpperCase()}`;
  }
  return variant.name || '—';
}

/**
 * Get the default variant from a product, or the first variant.
 */
export function getDefaultVariant(product: Product): ProductVariant | undefined {
  if (!product.variants || product.variants.length === 0) return undefined;
  return product.variants.find((v) => v.is_default) || product.variants[0];
}

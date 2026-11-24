/**
 * Inventory Types — Complete TypeScript definitions
 * Zero `any` types. Mission-critical stock data.
 */

// ── Enums ────────────────────────────────────────────────

export enum StockStatus {
  IN_STOCK = 'IN_STOCK',
  LOW_STOCK = 'LOW_STOCK',
  OUT_OF_STOCK = 'OUT_OF_STOCK',
}

export enum MovementType {
  RESTOCK = 'RESTOCK',
  RESERVE = 'RESERVE',
  CONFIRM = 'CONFIRM',
  RELEASE = 'RELEASE',
  PURCHASE = 'PURCHASE',
}

export enum BatchStatus {
  ACTIVE = 'ACTIVE',
  DEPLETED = 'DEPLETED',
}

export enum ExpiryStatus {
  EXPIRED = 'EXPIRED',
  CRITICAL = 'CRITICAL',
  WARNING = 'WARNING',
  SAFE = 'SAFE',
  NONE = 'NONE',
}

export enum AdjustmentType {
  SET = 'set',
  ADD = 'add',
  REMOVE = 'remove',
}

export type ReferenceType = 'order' | 'purchase_order' | 'manual';

// ── Joined Sub-entities ──────────────────────────────────

export interface StockProduct {
  id: number;
  name: string;
  primaryImageUrl: string | null;
}

export interface StockVariant {
  id: number;
  name: string | null;
  quantity: number;
  unit: string;
  unitDisplay: string;
  sku: string;
  price: number;
  product: StockProduct;
}

export interface StockUser {
  id: number;
  name: string;
}

export interface StockSupplier {
  id: number;
  name: string;
}

// ── Core Entities ────────────────────────────────────────

export interface StockItem {
  id: number;
  variantId: number;
  warehouseId: number;
  productId: number;
  stock: number;
  reservedStock: number;
  lowStockThreshold: number;
  status: StockStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
  lastMovementAt: string | null;
  variant: StockVariant;
}

export interface StockSummary {
  totalSkus: number;
  inStockCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalStockValue: number;
  percentInStock: number;
}

export interface StockMovement {
  id: number;
  variant_id: number;
  warehouse_id: number;
  type: MovementType;
  quantity: number;
  stock_before: number;
  stock_after: number;
  reserved_before: number;
  reserved_after: number;
  reference_type: ReferenceType;
  reference_id: number | null;
  notes: string | null;
  created_by: number;
  created_at: string;
  variant: StockVariant;
  createdByUser: StockUser | null;
}

export interface InventoryBatch {
  id: number;
  variant_id: number;
  warehouse_id: number;
  supplier_id: number | null;
  purchase_order_id: number | null;
  batch_number: string;
  quantity_received: number;
  quantity_remaining: number;
  expiry_date: string | null;
  manufacturing_date: string | null;
  status: BatchStatus;
  created_at: string;
  variant: StockVariant;
  supplier: StockSupplier | null;
  purchaseOrderNumber: string | null;
}

export interface ExpiringBatchSummary {
  expired: number;
  critical: number;
  warning: number;
  healthy: number;
  batches: InventoryBatch[];
}

// ── DTOs (request bodies) ────────────────────────────────

export interface RestockDto {
  variantId: number;
  warehouseId: number;
  quantity: number;
  /** Type of restock: 'direct' | 'purchase_order'. Used for stock movement reference tracking. */
  referenceType?: string;
  supplierId?: number;
  batchNumber?: string;
  manufacturingDate?: string;
  expiryDate?: string;
  purchaseOrderRef?: string;
  notes?: string;
  /**
   * How this restock was sourced, recorded on the stock movement.
   * Accepted by the backend RestockDto
   * (src/inventory/dto/create-inventory.dto.ts) as an optional string;
   * RestockModal sends 'direct' or 'purchase_order'.
   */
  referenceType?: string;
}

export interface AdjustStockDto {
  variantId: number;
  warehouseId: number;
  adjustmentType: AdjustmentType;
  quantity: number;
  reason: string;
  notes?: string;
}

export interface UpdateThresholdDto {
  threshold: number;
}

// ── Filter Params ────────────────────────────────────────

export interface StockFilters {
  page: number;
  limit: number;
  search?: string;
  categoryId?: number;
  status?: StockStatus;
  warehouseId?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface MovementFilters {
  page: number;
  limit: number;
  type?: MovementType | MovementType[];
  search?: string;
  referenceType?: ReferenceType;
  dateFrom?: string;
  dateTo?: string;
  warehouseId?: number;
}

export interface BatchFilters {
  page: number;
  limit: number;
  status?: BatchStatus;
  expiryFilter?: 'expired' | 'within7' | 'within30' | 'noExpiry';
  supplierId?: number;
  search?: string;
  warehouseId?: number;
}

// ── API Responses ────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface RestockResponse {
  movement: StockMovement;
  updatedStock: StockItem;
}

export interface AdjustResponse {
  movement: StockMovement;
  updatedStock: StockItem;
}

/**
 * Inventory & Warehouse Types — aligned with backend entities
 */

// ─── Warehouse ────────────────────────────────────
export interface Warehouse {
  id: number;
  name: string;
  code: string;
  location?: string;
  address?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateWarehouseRequest {
  name: string;
  code: string;
  location?: string;
  address?: string;
  is_active?: boolean;
}

export type UpdateWarehouseRequest = Partial<CreateWarehouseRequest>;

// ─── Warehouse Stock (per variant per warehouse) ──
export interface WarehouseStock {
  id: number;
  variant: { id: number; name: string; sku: string; price: number; product?: { id: number; name: string } };
  warehouse: { id: number; name: string; code?: string };
  product?: { id: number; name: string };
  stock: number;
  reserved_stock: number;
  low_stock_threshold: number;
  status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  version: number;
  created_at: string;
  updated_at: string;
}

// ─── Variant Stock Summary (aggregated) ───────────
export interface VariantStockSummary {
  variant_id: number;
  total_stock: number;
  reserved: number;
  available: number;
  warehouses: {
    warehouse_id: number;
    warehouse_name: string;
    stock: number;
    reserved: number;
    available: number;
    status: string;
  }[];
}

// ─── Stock Movement (audit trail) ─────────────────
export interface StockMovement {
  id: number;
  variant: { id: number; name: string; sku: string };
  warehouse?: { id: number; name: string };
  type: 'RESTOCK' | 'RESERVE' | 'CONFIRM' | 'RELEASE' | 'ADJUSTMENT' | 'TRANSFER';
  quantity: number;
  stock_before: number;
  stock_after: number;
  reserved_before: number;
  reserved_after: number;
  reference_type?: string;
  reference_id?: number;
  notes?: string;
  created_by?: { id: number; name: string };
  created_at: string;
}

// ─── Restock Request ──────────────────────────────
export interface RestockRequest {
  variant_id: number;
  warehouse_id: number;
  quantity: number;
  notes?: string;
  reference_type?: string;
  reference_id?: number;
}

// ─── Adjust Stock (increase/decrease) ─────────────
export interface AdjustStockRequest {
  variant_id: number;
  warehouse_id: number;
  type: 'INCREASE' | 'DECREASE';
  quantity: number;
  reason: string;
  notes?: string;
}

// ─── Transfer Stock ───────────────────────────────
export interface TransferStockRequest {
  variant_id: number;
  source_warehouse_id: number;
  destination_warehouse_id: number;
  quantity: number;
  notes?: string;
}

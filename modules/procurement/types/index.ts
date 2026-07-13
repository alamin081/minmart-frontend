/**
 * Procurement Types — Supplier, PurchaseOrder, PO Items, Batch
 */

// ─── Supplier ─────────────────────────────────────
export interface Supplier {
  id: number;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  contact_person?: string;
  rating: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateSupplierRequest {
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  contact_person?: string;
  is_active?: boolean;
}

export type UpdateSupplierRequest = Partial<CreateSupplierRequest>;

// ─── Purchase Order ───────────────────────────────
export type POStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'ORDERED' | 'PARTIALLY_RECEIVED' | 'RECEIVED' | 'CANCELLED';

export interface PurchaseOrderItem {
  id: number;
  variant: { id: number; name: string; sku: string; price?: number; product?: { id: number; name: string } };
  quantity: number;
  unit_cost: number;
  received_quantity: number;
  total_cost: number;
}

export interface PurchaseOrder {
  id: number;
  po_number: string;
  supplier: Supplier;
  warehouse?: { id: number; name: string; code?: string };
  status: POStatus;
  total_amount: number;
  notes?: string;
  ordered_at?: string;
  approved_at?: string;
  received_at?: string;
  created_by?: { id: number; name: string };
  approved_by?: { id: number; name: string };
  items: PurchaseOrderItem[];
  created_at: string;
  updated_at: string;
}

export interface CreatePOItemRequest {
  variant_id: number;
  quantity: number;
  unit_cost: number;
}

export interface CreatePORequest {
  supplier_id: number;
  warehouse_id: number;
  notes?: string;
  items: CreatePOItemRequest[];
}

export interface ReceiveItemRequest {
  po_item_id: number;
  received_quantity: number;
  batch_number?: string;
  expiry_date?: string;
  manufacturing_date?: string;
}

export interface ReceiveStockRequest {
  items: ReceiveItemRequest[];
  notes?: string;
}

// ─── Inventory Batch ──────────────────────────────
export interface InventoryBatch {
  id: number;
  variant: { id: number; name: string; sku: string };
  warehouse: { id: number; name: string };
  supplier?: { id: number; name: string };
  purchase_order?: { id: number; po_number: string };
  batch_number: string;
  quantity_received: number;
  quantity_remaining: number;
  expiry_date?: string;
  manufacturing_date?: string;
  status: 'ACTIVE' | 'EXPIRED' | 'DEPLETED';
  created_at: string;
  updated_at: string;
}

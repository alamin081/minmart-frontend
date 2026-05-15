/**
 * Inventory API — Stock operations aligned with backend controller
 * Endpoints: restock, reserve, confirm, release, variant stock, movements
 */
import apiClient from '@/lib/api/client';
import type {
  WarehouseStock, VariantStockSummary, StockMovement,
  RestockRequest, AdjustStockRequest, TransferStockRequest,
} from '../types';

export const inventoryStockApi = {
  // ─── Queries ────────────────────────────────
  async getByProduct(productId: number): Promise<WarehouseStock[]> {
    const res = await apiClient.get(`/inventory/product/${productId}`);
    return res.data.data || res.data;
  },

  async getVariantStock(variantId: number): Promise<VariantStockSummary> {
    const res = await apiClient.get(`/inventory/variant/${variantId}`);
    return res.data.data || res.data;
  },

  async getMovements(variantId: number, limit = 50): Promise<StockMovement[]> {
    const res = await apiClient.get(`/inventory/variant/${variantId}/movements`, { params: { limit } });
    return res.data.data || res.data;
  },

  // ─── Mutations ──────────────────────────────
  async restock(data: RestockRequest): Promise<WarehouseStock> {
    const res = await apiClient.post('/inventory/restock', data);
    return res.data.data || res.data;
  },

  async adjust(data: AdjustStockRequest): Promise<WarehouseStock> {
    // Adjustment = restock (increase) or confirm (decrease) with reason tracking
    if (data.type === 'INCREASE') {
      return this.restock({
        variant_id: data.variant_id,
        warehouse_id: data.warehouse_id,
        quantity: data.quantity,
        notes: `[ADJUSTMENT] ${data.reason}: ${data.notes || ''}`.trim(),
        reference_type: 'adjustment',
      });
    } else {
      // Decrease: reserve then confirm to properly deduct
      await apiClient.post('/inventory/reserve', {
        variant_id: data.variant_id,
        warehouse_id: data.warehouse_id,
        quantity: data.quantity,
        reference_type: 'adjustment',
      });
      const res = await apiClient.post('/inventory/confirm', {
        variant_id: data.variant_id,
        warehouse_id: data.warehouse_id,
        quantity: data.quantity,
        reference_type: 'adjustment',
      });
      return res.data.data || res.data;
    }
  },

  async transfer(data: TransferStockRequest): Promise<void> {
    // Transfer = reserve from source → confirm deduction → restock destination
    // Atomic from backend perspective (each step is transactional)
    await apiClient.post('/inventory/reserve', {
      variant_id: data.variant_id,
      warehouse_id: data.source_warehouse_id,
      quantity: data.quantity,
      reference_type: 'transfer',
    });
    await apiClient.post('/inventory/confirm', {
      variant_id: data.variant_id,
      warehouse_id: data.source_warehouse_id,
      quantity: data.quantity,
      reference_type: 'transfer',
    });
    await apiClient.post('/inventory/restock', {
      variant_id: data.variant_id,
      warehouse_id: data.destination_warehouse_id,
      quantity: data.quantity,
      notes: data.notes || 'Inter-warehouse transfer',
      reference_type: 'transfer',
    });
  },
};

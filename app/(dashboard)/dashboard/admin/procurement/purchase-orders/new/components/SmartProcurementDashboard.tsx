'use client';

import { useMemo, useState } from 'react';
import { Package, AlertTriangle, HelpCircle, RefreshCw, Calendar, Award, UserCheck, Plus, Check } from 'lucide-react';
import type { Product, ProductVariant } from '@/types/product.types';
import type { StockItem } from '@/modules/inventory/types/inventory.types';

interface DashboardVariant {
  id: number;
  name: string;
  sku: string;
  price: number;
  cost_price: number;
  segment: 'low_stock' | 'out_of_stock' | 'never_purchased' | 'new_product' | 'frequent' | 'recent' | 'supplier';
  stockInfo?: {
    stock: number;
    available: number;
    reserved: number;
  };
  supplierMeta?: {
    lastPurchaseCost?: number;
    lastPurchaseDate?: string;
  };
}

interface SmartProcurementDashboardProps {
  supplierId: number;
  warehouseId: number;
  products: Product[];
  stocks: StockItem[];
  purchaseOrders: any[];
  items: any[];
  onAddVariant: (variant: any) => void;
}

export function SmartProcurementDashboard({
  supplierId,
  warehouseId,
  products,
  stocks,
  purchaseOrders,
  items,
  onAddVariant,
}: SmartProcurementDashboardProps) {
  const [activeTab, setActiveTab] = useState<'low_stock' | 'out_of_stock' | 'never_purchased' | 'new_product' | 'frequent' | 'recent' | 'supplier'>('low_stock');

  // Compute stats and segments
  const dashboardData = useMemo(() => {
    const stockMap = new Map<number, StockItem>();
    stocks.forEach((s) => {
      if (warehouseId === 0 || s.warehouseId === warehouseId) {
        stockMap.set(s.variantId, s);
      }
    });

    // Helper to find variant's stock
    const getStockData = (vId: number) => {
      const s = stockMap.get(vId);
      if (s) {
        return {
          stock: s.stock,
          available: Math.max(s.stock - s.reservedStock, 0),
          reserved: s.reservedStock,
          threshold: s.lowStockThreshold,
        };
      }
      return { stock: 0, available: 0, reserved: 0, threshold: 10 };
    };

    // Parse purchase history
    const purchaseMap = new Map<number, { count: number; lastDate: string; lastCost: number; supplierIds: Set<number> }>();
    purchaseOrders.forEach((po) => {
      const sId = po.supplier?.id;
      const date = po.created_at;
      (po.items || []).forEach((item: any) => {
        const vId = item.variant?.id;
        if (!vId) return;
        const prev = purchaseMap.get(vId) || { count: 0, lastDate: '', lastCost: 0, supplierIds: new Set<number>() };
        prev.count += 1;
        if (sId) prev.supplierIds.add(sId);
        if (!prev.lastDate || new Date(date) > new Date(prev.lastDate)) {
          prev.lastDate = date;
          prev.lastCost = Number(item.unit_cost || 0);
        }
        purchaseMap.set(vId, prev);
      });
    });

    const lowStock: DashboardVariant[] = [];
    const outOfStock: DashboardVariant[] = [];
    const neverPurchased: DashboardVariant[] = [];
    const newProducts: DashboardVariant[] = [];
    const frequentList: DashboardVariant[] = [];
    const recentList: DashboardVariant[] = [];
    const supplierList: DashboardVariant[] = [];

    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    products.forEach((product) => {
      const isNew = product.created_at ? new Date(product.created_at) > fourteenDaysAgo : false;

      (product.variants || []).map((variant) => {
        const stockInfo = getStockData(variant.id);
        const pInfo = purchaseMap.get(variant.id);

        const dVar: DashboardVariant = {
          id: variant.id,
          name: `${product.name} - ${variant.name || 'Standard'}`,
          sku: variant.sku,
          price: Number(variant.price || 0),
          cost_price: Number(variant.cost_price || variant.price || 0),
          segment: 'low_stock',
          stockInfo: {
            stock: stockInfo.stock,
            available: stockInfo.available,
            reserved: stockInfo.reserved,
          },
          ...(pInfo && {
            supplierMeta: {
              lastPurchaseCost: pInfo.lastCost,
              lastPurchaseDate: pInfo.lastDate,
            },
          }),
        };

        // Out of Stock
        if (stockInfo.stock === 0) {
          outOfStock.push({ ...dVar, segment: 'out_of_stock' });
        } 
        // Low Stock
        else if (stockInfo.stock <= stockInfo.threshold) {
          lowStock.push({ ...dVar, segment: 'low_stock' });
        }

        // Never Purchased
        if (!pInfo && stockInfo.stock === 0) {
          neverPurchased.push({ ...dVar, segment: 'never_purchased' });
        }

        // New Products
        if (isNew && stockInfo.stock === 0) {
          newProducts.push({ ...dVar, segment: 'new_product' });
        }

        // Frequently Purchased
        if (pInfo && pInfo.count >= 2) {
          frequentList.push({ ...dVar, segment: 'frequent' });
        }

        // Recently Purchased
        if (pInfo && pInfo.lastDate) {
          recentList.push({ ...dVar, segment: 'recent' });
        }

        // Supplier specific
        if (supplierId > 0 && pInfo && pInfo.supplierIds.has(supplierId)) {
          supplierList.push({ ...dVar, segment: 'supplier' });
        }
      });
    });

    // Sort frequently purchased by count
    frequentList.sort((a, b) => {
      const aCount = purchaseMap.get(a.id)?.count || 0;
      const bCount = purchaseMap.get(b.id)?.count || 0;
      return bCount - aCount;
    });

    // Sort recently purchased by date
    recentList.sort((a, b) => {
      const aDate = purchaseMap.get(a.id)?.lastDate || '';
      const bDate = purchaseMap.get(b.id)?.lastDate || '';
      return new Date(bDate).getTime() - new Date(aDate).getTime();
    });

    return {
      low_stock: lowStock,
      out_of_stock: outOfStock,
      never_purchased: neverPurchased,
      new_product: newProducts,
      frequent: frequentList,
      recent: recentList,
      supplier: supplierList,
    };
  }, [products, stocks, purchaseOrders, supplierId, warehouseId]);

  const currentTabItems = useMemo(() => {
    return dashboardData[activeTab] || [];
  }, [dashboardData, activeTab]);

  const tabs = [
    { id: 'low_stock', label: 'Low Stock', icon: AlertTriangle, color: 'text-amber-500 bg-amber-50 border-amber-200' },
    { id: 'out_of_stock', label: 'Out of Stock', icon: Package, color: 'text-red-500 bg-red-50 border-red-200' },
    { id: 'never_purchased', label: 'Never Purchased', icon: HelpCircle, color: 'text-gray-500 bg-gray-50 border-gray-200' },
    { id: 'new_product', label: 'New Products', icon: RefreshCw, color: 'text-blue-500 bg-blue-50 border-blue-200' },
    { id: 'frequent', label: 'Frequently Bought', icon: Award, color: 'text-violet-500 bg-violet-50 border-violet-200' },
    { id: 'recent', label: 'Recently Bought', icon: Calendar, color: 'text-indigo-500 bg-indigo-50 border-indigo-200' },
    ...(supplierId > 0 ? [{ id: 'supplier', label: 'Supplier Catalog', icon: UserCheck, color: 'text-emerald-500 bg-emerald-50 border-emerald-200' }] : []),
  ] as const;

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-6">
      <div>
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Smart Procurement Dashboard</h3>
        <p className="text-xs text-gray-400 mt-0.5">Automated suggestions based on current inventory levels and supplier history</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gray-100 pb-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const count = (dashboardData[tab.id as keyof typeof dashboardData] || []).length;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                isActive
                  ? 'bg-gray-900 text-white border-gray-900 shadow-sm'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Icon size={14} className={isActive ? 'text-white' : 'text-gray-400'} />
              {tab.label}
              <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Horizontal List Cards */}
      <div className="overflow-x-auto pb-2 flex gap-4 scrollbar-thin scrollbar-thumb-gray-200">
        {currentTabItems.length === 0 ? (
          <div className="text-center py-8 text-gray-400 w-full text-sm">
            No items in this segment.
          </div>
        ) : (
          currentTabItems.map((variant) => {
            const isAdded = items.some((item) => item.variant_id === variant.id);
            return (
              <div
                key={variant.id}
                className="w-64 shrink-0 border border-gray-100 rounded-xl p-4 bg-gray-50/50 flex flex-col justify-between hover:shadow-sm transition-all"
              >
                <div className="space-y-1.5">
                  <div className="flex justify-between items-start gap-1">
                    <p className="text-xs font-bold text-gray-800 line-clamp-2" title={variant.name}>
                      {variant.name}
                    </p>
                  </div>
                  <p className="text-[10px] text-gray-400 font-mono">SKU: {variant.sku}</p>
                  
                  {variant.stockInfo && (
                    <div className="flex justify-between text-[10px] text-gray-500 pt-1 border-t border-gray-100">
                      <span>Stock: <b>{variant.stockInfo.stock}</b></span>
                      <span>Avail: <b className={variant.stockInfo.available === 0 ? 'text-red-500' : 'text-emerald-600'}>{variant.stockInfo.available}</b></span>
                    </div>
                  )}

                  {variant.supplierMeta?.lastPurchaseCost && (
                    <div className="text-[9px] text-gray-400">
                      Last Bought: ৳{variant.supplierMeta.lastPurchaseCost}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
                  <span className="text-xs font-extrabold text-blue-600">৳{variant.cost_price}</span>
                  <button
                    type="button"
                    disabled={isAdded}
                    onClick={() => onAddVariant(variant)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      isAdded
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-600'
                        : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 shadow-sm'
                    }`}
                  >
                    {isAdded ? <Check size={12} /> : <Plus size={12} />}
                    {isAdded ? 'Added' : 'Add Item'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

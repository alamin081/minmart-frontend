/**
 * LowStockAlerts — Collapsible alert section showing 5 most urgent items
 */
'use client';

import { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Package } from 'lucide-react';
import { useLowStockAlerts } from '../../hooks/useLowStockAlerts';
import { useStockSummary } from '../../hooks/useStockSummary';
import { computeStockState, formatStockDisplay, getInventoryImageSrc } from '../../utils/inventory.utils';
import { STOCK_STATUS_CONFIG } from '../../constants/inventory.constants';
import type { StockItem, StockStatus } from '../../types/inventory.types';

interface LowStockAlertsProps {
  onRestock: (item: StockItem) => void;
  onShowAllLowStock: () => void;
}

export function LowStockAlerts({ onRestock, onShowAllLowStock }: LowStockAlertsProps) {
  const { data: summary } = useStockSummary();
  const { data: items = [], isLoading } = useLowStockAlerts();
  const [isOpen, setIsOpen] = useState(true);

  const totalLow = (summary?.lowStockCount ?? 0) + (summary?.outOfStockCount ?? 0);

  // Don't render if no low stock
  if (!isLoading && totalLow === 0) return null;

  return (
    <div className="bg-amber-50/60 border border-amber-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-amber-50 transition-colors"
        aria-expanded={isOpen}
        aria-controls="low-stock-panel"
      >
        <div className="flex items-center gap-2.5">
          <AlertTriangle size={18} className="text-amber-500" />
          <span className="text-sm font-bold text-amber-800">
            Low Stock Alerts
          </span>
          <span className="px-2 py-0.5 bg-amber-200 text-amber-800 rounded-full text-xs font-bold">
            {totalLow}
          </span>
        </div>
        {isOpen ? (
          <ChevronUp size={16} className="text-amber-400" />
        ) : (
          <ChevronDown size={16} className="text-amber-400" />
        )}
      </button>

      {/* Panel */}
      {isOpen && (
        <div id="low-stock-panel" className="px-5 pb-4">
          {isLoading ? (
            <div className="space-y-2 animate-pulse">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-xl">
                  <div className="w-8 h-8 bg-gray-100 rounded-lg" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-32 bg-gray-100 rounded" />
                    <div className="h-3 w-20 bg-gray-100 rounded" />
                  </div>
                  <div className="h-8 w-24 bg-gray-100 rounded-lg" />
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="space-y-1.5">
                {items.map((item) => {
                  const { available, status } = computeStockState(
                    item.stock,
                    item.reserved_stock,
                    item.low_stock_threshold,
                  );
                  const statusCfg = STOCK_STATUS_CONFIG[status];

                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100"
                    >
                      {/* Product image */}
                      <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                        {item.variant?.product?.primaryImageUrl ? (
                          <img
                            src={getInventoryImageSrc(item.variant.product.primaryImageUrl)}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Package size={14} className="text-gray-300" />
                        )}
                      </div>

                      {/* Product info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">
                          {item.variant?.product?.name || 'Unknown Product'}
                        </p>
                        <p className="text-xs text-gray-400">
                          {item.variant.unit_display} · SKU: {item.variant.sku}
                        </p>
                      </div>

                      {/* Available count */}
                      <div className="text-right shrink-0">
                        <p className={`text-sm font-bold ${available === 0 ? 'text-red-600' : 'text-amber-600'}`}>
                          {formatStockDisplay(available)}
                        </p>
                        <p className="text-[10px] text-gray-400">
                          / {formatStockDisplay(item.low_stock_threshold)} threshold
                        </p>
                      </div>

                      {/* Status badge */}
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${statusCfg.bgColor} ${statusCfg.color} ${statusCfg.borderColor}`}>
                        {statusCfg.icon} {statusCfg.label}
                      </span>

                      {/* Restock button */}
                      <button
                        onClick={() => onRestock(item)}
                        className="px-3 py-1.5 bg-violet-600 text-white text-xs font-bold rounded-lg hover:bg-violet-700 transition-colors shrink-0"
                      >
                        Restock
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Footer */}
              {totalLow > items.length && (
                <div className="mt-3 text-center">
                  <button
                    onClick={onShowAllLowStock}
                    className="text-xs font-semibold text-amber-700 hover:text-amber-900 transition-colors"
                  >
                    Viewing {items.length} of {totalLow} items — Show all low stock →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

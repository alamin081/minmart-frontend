'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { Search, Loader2, Info } from 'lucide-react';
import { useProducts } from '@/modules/catalog/hooks/useProducts';
import type { Product, ProductVariant } from '@/types/product.types';
import type { StockItem } from '@/modules/inventory/types/inventory.types';

interface ProductSearchAutocompleteProps {
  supplierId: number;
  warehouseId: number;
  stocks: StockItem[];
  purchaseOrders: any[];
  items: any[];
  onAddVariant: (variant: any) => void;
}

export function ProductSearchAutocomplete({
  supplierId,
  warehouseId,
  stocks,
  purchaseOrders,
  items,
  onAddVariant,
}: ProductSearchAutocompleteProps) {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debouncing query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 250);
    return () => clearTimeout(handler);
  }, [query]);

  const { data: searchResults, isLoading: isSearching } = useProducts(
    debouncedQuery.trim().length >= 2 ? { search: debouncedQuery } : undefined
  );

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute derived values mapping variant ID to stock, PO info, and status
  const variantsWithMeta = useMemo(() => {
    if (!searchResults?.data) return [];

    const stockMap = new Map<number, StockItem>();
    stocks.forEach((s) => {
      if (warehouseId === 0 || s.warehouseId === warehouseId) {
        stockMap.set(s.variantId, s);
      }
    });

    const purchaseMap = new Map<number, { count: number; lastDate: string; lastCost: number; supplierName: string }>();
    purchaseOrders.forEach((po) => {
      const sName = po.supplier?.name;
      const date = po.created_at;
      (po.items || []).forEach((item: any) => {
        const vId = item.variant?.id;
        if (!vId) return;
        const prev = purchaseMap.get(vId) || { count: 0, lastDate: '', lastCost: 0, supplierName: '' };
        prev.count += 1;
        if (sName) prev.supplierName = sName;
        if (!prev.lastDate || new Date(date) > new Date(prev.lastDate)) {
          prev.lastDate = date;
          prev.lastCost = Number(item.unit_cost || 0);
        }
        purchaseMap.set(vId, prev);
      });
    });

    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    const list: any[] = [];
    searchResults.data.forEach((product: Product) => {
      const isNew = product.created_at ? new Date(product.created_at) > fourteenDaysAgo : false;

      (product.variants || []).forEach((variant: ProductVariant) => {
        const stockInfo = stockMap.get(variant.id);
        const pInfo = purchaseMap.get(variant.id);

        const currentStock = stockInfo ? stockInfo.stock : 0;
        const reservedStock = stockInfo ? stockInfo.reservedStock : 0;
        const availableStock = Math.max(currentStock - reservedStock, 0);
        const threshold = stockInfo ? stockInfo.lowStockThreshold : 10;

        let status: 'AVAILABLE' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'NEVER_PURCHASED' | 'NEW_PRODUCT' = 'AVAILABLE';
        if (currentStock === 0 && !pInfo) {
          status = 'NEVER_PURCHASED';
        } else if (currentStock === 0 && isNew) {
          status = 'NEW_PRODUCT';
        } else if (currentStock === 0) {
          status = 'OUT_OF_STOCK';
        } else if (currentStock <= threshold) {
          status = 'LOW_STOCK';
        }

        const isAdded = items.some((item) => item.variant_id === variant.id);

        list.push({
          id: variant.id,
          name: `${product.name} - ${variant.name || 'Standard'}`,
          sku: variant.sku,
          barcode: variant.barcode,
          price: Number(variant.price || 0),
          cost_price: Number(variant.cost_price || variant.price || 0),
          productName: product.name,
          categoryName: product.category?.name || 'Uncategorized',
          brandName: product.brand?.name || 'Unknown',
          isAdded,
          stock: currentStock,
          reserved: reservedStock,
          available: availableStock,
          status,
          supplierMeta: pInfo ? {
            lastCost: pInfo.lastCost,
            lastDate: pInfo.lastDate,
            supplierName: pInfo.supplierName,
          } : undefined,
        });
      });
    });

    return list;
  }, [searchResults, stocks, purchaseOrders, warehouseId, items]);

  // Handle Keyboard Navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown || variantsWithMeta.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < variantsWithMeta.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < variantsWithMeta.length) {
        const selected = variantsWithMeta[activeIndex];
        if (!selected.isAdded) {
          onAddVariant(selected);
          setQuery('');
          setShowDropdown(false);
          setActiveIndex(-1);
        }
      }
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
      setActiveIndex(-1);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">🟢 Available</span>;
      case 'LOW_STOCK':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100">🟠 Low Stock</span>;
      case 'OUT_OF_STOCK':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-600 border border-red-100">🔴 Out of Stock</span>;
      case 'NEVER_PURCHASED':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-600 border border-purple-100">🔵 Never Purchased</span>;
      case 'NEW_PRODUCT':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-100">🟣 New Product</span>;
      default:
        return null;
    }
  };

  return (
    <div ref={containerRef} className="relative z-20">
      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Search and Add Product Variant</label>
      <div className="relative">
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={18} className="text-gray-400" />
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowDropdown(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setShowDropdown(true)}
          onKeyDown={handleKeyDown}
          placeholder="Type variant name, SKU, or barcode (Arrow keys to navigate, Enter to select)..."
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-gray-300"
        />
        {isSearching && (
          <span className="absolute inset-y-0 right-3 flex items-center">
            <Loader2 className="animate-spin text-gray-400" size={16} />
          </span>
        )}
      </div>

      {showDropdown && query.trim().length >= 2 && (
        <div className="absolute w-full mt-1.5 bg-white border border-gray-200 rounded-2xl shadow-2xl max-h-96 overflow-y-auto divide-y divide-gray-100">
          {variantsWithMeta.length === 0 ? (
            <div className="p-4 text-center text-sm text-gray-500">
              {isSearching ? 'Searching database...' : 'No variants found.'}
            </div>
          ) : (
            variantsWithMeta.map((variant, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={variant.id}
                  type="button"
                  disabled={variant.isAdded}
                  onClick={() => {
                    onAddVariant(variant);
                    setQuery('');
                    setShowDropdown(false);
                    setActiveIndex(-1);
                  }}
                  className={`w-full text-left p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors disabled:opacity-50 ${
                    isActive ? 'bg-blue-50/50' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-extrabold text-gray-800 truncate">{variant.name}</p>
                      {getStatusBadge(variant.status)}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400 font-medium">
                      <span>SKU: <span className="font-mono">{variant.sku}</span></span>
                      {variant.barcode && <span>Barcode: <span className="font-mono">{variant.barcode}</span></span>}
                      <span>Category: <b>{variant.categoryName}</b></span>
                      <span>Brand: <b>{variant.brandName}</b></span>
                    </div>

                    {/* Stock overview row */}
                    <div className="flex items-center gap-4 pt-1 text-[11px] text-gray-500">
                      <span>Stock: <b>{variant.stock}</b></span>
                      <span>Reserved: <b>{variant.reserved}</b></span>
                      <span>Available: <b className={variant.available === 0 ? 'text-red-500' : 'text-emerald-600'}>{variant.available}</b></span>
                    </div>

                    {/* Previous purchase supplier intelligence */}
                    {variant.supplierMeta && (
                      <div className="flex items-center gap-2 text-[10px] text-blue-600 bg-blue-50/50 px-2 py-0.5 rounded border border-blue-100/50 w-fit">
                        <Info size={10} />
                        <span>
                          Last from <b>{variant.supplierMeta.supplierName}</b> @ ৳{variant.supplierMeta.lastCost} on {new Date(variant.supplierMeta.lastDate).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-2 shrink-0">
                    <div className="text-right">
                      <p className="text-[10px] text-gray-400">Default Cost</p>
                      <p className="text-sm font-extrabold text-gray-900">৳{variant.cost_price.toLocaleString()}</p>
                    </div>
                    {variant.isAdded ? (
                      <span className="px-2 py-1 rounded text-[10px] font-bold text-amber-600 bg-amber-50 border border-amber-100">Already Added</span>
                    ) : (
                      <span className={`px-2 py-1 rounded text-[10px] font-bold ${isActive ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}>
                        Quick Add
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

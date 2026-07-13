'use client';

import { useState, useRef } from 'react';
import { Trash2, ChevronDown, ChevronUp, AlertCircle, Info, ChevronRight } from 'lucide-react';

interface POFormItem {
  key: number;
  variant_id: number;
  name: string;
  sku: string;
  suggested_cost: number;
  quantity: number;
  unit_cost: number;
  // Extra UI props derived
  brandName?: string;
  categoryName?: string;
  stock?: number;
  reserved?: number;
  available?: number;
  supplierMeta?: {
    lastCost: number;
    lastDate: string;
    supplierName: string;
  };
}

interface LineItemsTableProps {
  items: POFormItem[];
  onRemoveItem: (key: number) => void;
  onUpdateQty: (key: number, qty: number) => void;
  onUpdateCost: (key: number, cost: number) => void;
}

export function LineItemsTable({
  items,
  onRemoveItem,
  onUpdateQty,
  onUpdateCost,
}: LineItemsTableProps) {
  const [expandedRowKeys, setExpandedRowKeys] = useState<Record<number, boolean>>({});
  const rowInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const toggleRow = (key: number) => {
    setExpandedRowKeys((p) => ({ ...p, [key]: !p[key] }));
  };

  const handleWheel = (e: React.WheelEvent<HTMLInputElement>, key: number, type: 'qty' | 'cost') => {
    e.preventDefault();
    const isUp = e.deltaY < 0;
    if (type === 'qty') {
      const currentVal = items.find((i) => i.key === key)?.quantity || 1;
      const newVal = Math.max(1, currentVal + (isUp ? 1 : -1));
      onUpdateQty(key, newVal);
    } else {
      const currentVal = items.find((i) => i.key === key)?.unit_cost || 0;
      const newVal = Math.max(0, currentVal + (isUp ? 5 : -5));
      onUpdateCost(key, newVal);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number, field: 'quantity' | 'unit_cost') => {
    if (e.key === 'Enter') {
      e.preventDefault();
      // Move to next row's field or focus next field in current row
      if (field === 'quantity') {
        const costRef = rowInputRefs.current[`${items[index].key}-unit_cost`];
        if (costRef) {
          costRef.focus();
          costRef.select();
        }
      } else if (index < items.length - 1) {
        const nextQtyRef = rowInputRefs.current[`${items[index + 1].key}-quantity`];
        if (nextQtyRef) {
          nextQtyRef.focus();
          nextQtyRef.select();
        }
      }
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Selected Items</h3>
        <span className="text-xs text-gray-400 font-semibold">{items.length} items added</span>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <AlertCircle size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm font-bold">No products added yet</p>
          <p className="text-xs mt-1">Use the search box or the smart dashboard above to add products.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="w-10 px-5 py-3"></th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Item details</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase text-center">Stock</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase text-center">Available</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase w-32">Qty</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase w-40">Unit Cost</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase text-right w-36">Line Total</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase w-12 text-center"></th>
              </tr>
            </thead>
            <tbody>
              {items.flatMap((item, index) => {
                const isExpanded = !!expandedRowKeys[item.key];
                
                // Calculate unit cost diff
                const diffCost = item.supplierMeta ? item.unit_cost - item.supplierMeta.lastCost : 0;
                
                return [
                  <tr key={item.key} className="border-b border-gray-50 group hover:bg-gray-50/30 transition-colors">
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => toggleRow(item.key)}
                        className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600"
                      >
                        {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div>
                        <p className="text-sm font-bold text-gray-800">{item.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-gray-400 font-mono">SKU: {item.sku}</span>
                          {item.brandName && <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.2 rounded font-medium">{item.brandName}</span>}
                          {item.categoryName && <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.2 rounded font-medium">{item.categoryName}</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-center text-sm font-semibold text-gray-600">
                      {item.stock ?? 0}
                    </td>
                    <td className="px-5 py-4 text-center text-sm font-semibold">
                      <span className={(item.available ?? 0) === 0 ? 'text-red-500' : 'text-emerald-600'}>
                        {item.available ?? 0}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center">
                        <input
                          type="number"
                          min="1"
                          ref={(el) => { rowInputRefs.current[`${item.key}-quantity`] = el; }}
                          value={item.quantity || ''}
                          onWheel={(e) => handleWheel(e, item.key, 'qty')}
                          onKeyDown={(e) => handleKeyDown(e, index, 'quantity')}
                          onChange={(e) => onUpdateQty(item.key, Math.max(1, Number(e.target.value)))}
                          className="w-20 px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-900 text-center font-bold focus:outline-none focus:border-blue-400"
                        />
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          ref={(el) => { rowInputRefs.current[`${item.key}-unit_cost`] = el; }}
                          value={item.unit_cost === 0 ? '0' : (item.unit_cost || '')}
                          onWheel={(e) => handleWheel(e, item.key, 'cost')}
                          onKeyDown={(e) => handleKeyDown(e, index, 'unit_cost')}
                          onChange={(e) => onUpdateCost(item.key, Math.max(0, Number(e.target.value)))}
                          className="w-32 px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-900 font-bold focus:outline-none focus:border-blue-400"
                        />
                        {diffCost !== 0 && item.supplierMeta && (
                          <div className={`text-[10px] font-bold ${diffCost > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                            {diffCost > 0 ? '▲' : '▼'} ৳{Math.abs(diffCost).toFixed(2)} vs last PO
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-bold text-gray-900">
                      ৳{(item.quantity * item.unit_cost).toLocaleString()}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>,
                  isExpanded && (
                    <tr key={`expanded-${item.key}`} className="bg-gray-50/50">
                      <td colSpan={8} className="px-6 py-4 border-b border-gray-100">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-600">
                          {/* Stock information details */}
                          <div className="space-y-2 bg-white p-3.5 rounded-xl border border-gray-100">
                            <p className="font-bold text-gray-800 uppercase tracking-wide text-[10px]">Stock Availability</p>
                            <div className="grid grid-cols-3 gap-2 text-center">
                              <div className="bg-gray-50 p-2 rounded-lg">
                                <p className="text-[10px] text-gray-400">Total Stock</p>
                                <p className="text-sm font-extrabold text-gray-800">{item.stock ?? 0}</p>
                              </div>
                              <div className="bg-gray-50 p-2 rounded-lg">
                                <p className="text-[10px] text-gray-400">Reserved</p>
                                <p className="text-sm font-extrabold text-gray-800">{item.reserved ?? 0}</p>
                              </div>
                              <div className="bg-gray-50 p-2 rounded-lg">
                                <p className="text-[10px] text-gray-400">Available</p>
                                <p className={`text-sm font-extrabold ${(item.available ?? 0) === 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                                  {item.available ?? 0}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Historical price information */}
                          <div className="space-y-2 bg-white p-3.5 rounded-xl border border-gray-100">
                            <p className="font-bold text-gray-800 uppercase tracking-wide text-[10px]">Procurement Intelligence</p>
                            <div className="space-y-1.5">
                              <div className="flex justify-between">
                                <span className="text-gray-400">Suggested Cost:</span>
                                <span className="font-bold text-gray-700">৳{item.suggested_cost.toLocaleString()}</span>
                              </div>
                              {item.supplierMeta ? (
                                <>
                                  <div className="flex justify-between">
                                    <span className="text-gray-400">Last Purchase Price:</span>
                                    <span className="font-bold text-gray-700">৳{item.supplierMeta.lastCost.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-400">Last Supplier:</span>
                                    <span className="font-bold text-gray-700">{item.supplierMeta.supplierName}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-400">Last Purchase Date:</span>
                                    <span className="font-bold text-gray-700">{new Date(item.supplierMeta.lastDate).toLocaleDateString()}</span>
                                  </div>
                                </>
                              ) : (
                                <div className="flex items-center gap-1.5 text-gray-400 pt-1 text-[11px]">
                                  <Info size={12} /> No previous purchase orders found for this variant.
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )
                ];
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

'use client';

import { Loader2, Save } from 'lucide-react';
import Link from 'next/link';

interface SummaryPanelProps {
  itemsCount: number;
  totalQty: number;
  subtotal: number;
  isValid: boolean;
  isPending: boolean;
}

export function SummaryPanel({
  itemsCount,
  totalQty,
  subtotal,
  isValid,
  isPending,
}: SummaryPanelProps) {
  return (
    <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4 rounded-2xl z-10">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <div>
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Line Items</span>
          <span className="text-sm font-black text-gray-800">{itemsCount} rows</span>
        </div>
        <div>
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Total Quantity</span>
          <span className="text-sm font-black text-gray-800">{totalQty} units</span>
        </div>
        <div>
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Subtotal</span>
          <span className="text-sm font-black text-gray-800">৳{subtotal.toLocaleString()}</span>
        </div>
        <div className="border-l border-gray-100 pl-6">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Grand Total</span>
          <span className="text-xl font-mono font-black text-gray-900">৳{subtotal.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex items-center gap-3 w-full md:w-auto justify-end">
        <Link
          href="/dashboard/admin/procurement/purchase-orders"
          className="w-1/2 md:w-auto text-center px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isPending || !isValid}
          className="w-1/2 md:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl text-sm font-black disabled:from-gray-300 disabled:to-gray-300 shadow-lg shadow-blue-200 disabled:shadow-none transition-all"
        >
          {isPending ? <Loader2 className="animate-spin" size={15} /> : <Save size={15} />}
          {isPending ? 'Creating...' : 'Create PO (Draft)'}
        </button>
      </div>
    </div>
  );
}

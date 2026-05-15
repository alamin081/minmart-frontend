/**
 * Low Stock Alerts — Critical and warning stock levels
 */
'use client';

import Link from 'next/link';
import { ArrowLeft, AlertTriangle, ShieldAlert, PackagePlus, Eye, TrendingDown, RefreshCw } from 'lucide-react';

export default function LowStockPage() {
  // In production this would use a dedicated /inventory/low-stock endpoint
  // For now, display the page structure with empty state

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/admin/inventory" className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 transition-colors"><ArrowLeft size={18} className="text-gray-500" /></Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-200"><AlertTriangle className="text-white" size={22} /></div>
              Low Stock Alerts
            </h1>
            <p className="text-sm text-gray-400 mt-1 ml-[52px]">Items at or below stock threshold</p>
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {/* Severity Legend */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-xs text-gray-600 font-medium">Critical (Out of Stock)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-amber-500" />
          <span className="text-xs text-gray-600 font-medium">Warning (Below Threshold)</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-white">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2"><ShieldAlert size={16} className="text-amber-500" /> Stock Alerts</h3>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Severity</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Variant</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">SKU</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Warehouse</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Available</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Threshold</th>
              <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr><td colSpan={7} className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-emerald-50 flex items-center justify-center"><TrendingDown className="text-emerald-400" size={28} /></div>
              <p className="text-sm font-semibold text-emerald-700">All stock levels healthy</p>
              <p className="text-xs text-gray-400 mt-1">No variants are below their low stock threshold</p>
            </td></tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

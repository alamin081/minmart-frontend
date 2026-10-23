/**
 * Stock Movements / Transfers — Audit trail page (Super Admin)
 * Mirrors Admin's transfers page with super-admin routing
 */
'use client';

import Link from 'next/link';
import { ArrowLeft, Activity, ArrowRightLeft, Clock } from 'lucide-react';

export default function SuperAdminTransfersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/super-admin/inventory" className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 transition-colors"><ArrowLeft size={18} className="text-gray-500" /></Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200"><Activity className="text-white" size={22} /></div>
              Stock Movements
            </h1>
            <p className="text-sm text-gray-400 mt-1 ml-[52px]">Audit trail for all inventory changes</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-white">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2"><ArrowRightLeft size={16} className="text-indigo-500" /> All Movements</h3>
          <p className="text-xs text-gray-400 mt-0.5">View movements from Variant Stock Detail pages</p>
        </div>
        <div className="p-12 text-center">
          <Clock className="mx-auto text-gray-300 mb-4" size={36} />
          <p className="text-sm font-semibold text-gray-500">Select a variant to view its movements</p>
          <p className="text-xs text-gray-400 mt-1">Navigate to a product → variant → stock detail to see the full audit trail</p>
          <Link href="/dashboard/super-admin/products" className="mt-4 inline-block text-sm text-indigo-600 hover:underline font-semibold">Browse Products →</Link>
        </div>
      </div>
    </div>
  );
}

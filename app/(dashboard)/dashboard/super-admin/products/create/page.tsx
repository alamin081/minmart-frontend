/**
 * Create Product Page — 4-step wizard (Super-Admin)
 * Uses the shared ProductWizard (same as admin).
 */
'use client';

import Link from 'next/link';
import { ChevronRight, Package } from 'lucide-react';
import { ProductWizard } from '@/modules/catalog/components/ProductForm/ProductWizard';

export default function CreateProductPage() {
  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <Link href="/dashboard/super-admin/products" className="text-gray-400 hover:text-violet-600 transition-colors">
          Products
        </Link>
        <ChevronRight size={14} className="text-gray-300" />
        <span className="text-gray-700 font-semibold">New Product</span>
      </div>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-200">
            <Package className="text-white" size={22} />
          </div>
          Create Product
        </h1>
        <p className="text-sm text-gray-400 mt-1 ml-[52px]">
          Fill in the details step by step. Progress is saved automatically.
        </p>
      </div>

      {/* Wizard */}
      <ProductWizard redirectPath="/dashboard/super-admin/products" />
    </div>
  );
}

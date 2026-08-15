/**
 * Edit Product Page — Reuses ProductWizard with pre-populated data (Super-Admin)
 */
'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, Package, Loader2, AlertCircle } from 'lucide-react';
import { useProduct } from '@/modules/catalog/hooks/useProducts';
import { ProductWizard } from '@/modules/catalog/components/ProductForm/ProductWizard';

export default function EditProductPage() {
  const params = useParams();
  const productId = Number(params.id);
  const { data: product, isLoading, error } = useProduct(productId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-10 h-10 animate-spin text-violet-500" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="text-center py-32">
        <AlertCircle size={40} className="mx-auto mb-3 text-red-400" />
        <p className="text-lg font-semibold text-gray-600">Product not found</p>
        <Link href="/dashboard/super-admin/products" className="text-sm text-violet-600 hover:underline mt-2 inline-block">
          ← Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <Link href="/dashboard/super-admin/products" className="text-gray-400 hover:text-violet-600 transition-colors">
          Products
        </Link>
        <ChevronRight size={14} className="text-gray-300" />
        <Link href={`/dashboard/super-admin/products/${product.id}`} className="text-gray-400 hover:text-violet-600 transition-colors truncate max-w-[150px]">
          {product.name}
        </Link>
        <ChevronRight size={14} className="text-gray-300" />
        <span className="text-gray-700 font-semibold">Edit</span>
      </div>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-200">
            <Package className="text-white" size={22} />
          </div>
          Edit Product
        </h1>
        <p className="text-sm text-gray-400 mt-1 ml-[52px]">
          Editing: <span className="text-gray-600 font-medium">{product.name}</span>
        </p>
      </div>

      {/* Wizard with product data */}
      <ProductWizard product={product} redirectPath="/dashboard/super-admin/products" />
    </div>
  );
}

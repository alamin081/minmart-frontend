/**
 * Edit Product Page — Update product metadata only
 */
'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import { ProductForm } from '@/modules/catalog/components';
import { useProduct, useUpdateProduct } from '@/modules/catalog/hooks';
import type { CreateProductRequest } from '@/types/product.types';

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const productId = Number(id);
  const { data: product, isLoading, error } = useProduct(productId || null);
  const updateMut = useUpdateProduct();

  const handleSubmit = (data: CreateProductRequest) => {
    updateMut.mutate(
      { id: productId, data },
      { onSuccess: () => router.push(`/dashboard/admin/products/${productId}`) },
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="animate-spin text-gray-400" size={24} />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <AlertCircle className="text-red-400 mb-3" size={32} />
        <h2 className="text-lg font-bold text-gray-800">Product not found</h2>
        <button onClick={() => router.back()} className="mt-4 text-sm text-emerald-600 hover:underline">← Go back</button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push(`/dashboard/admin/products/${productId}`)}
          className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
        >
          <ArrowLeft size={18} className="text-gray-500" />
        </button>
        <div>
          <nav className="flex items-center gap-1 text-xs text-gray-400 mb-0.5">
            <Link href="/dashboard/admin/products" className="hover:text-emerald-600">Products</Link>
            <span>/</span>
            <Link href={`/dashboard/admin/products/${productId}`} className="hover:text-emerald-600">{product.name}</Link>
            <span>/</span>
            <span className="text-gray-600 font-medium">Edit</span>
          </nav>
          <h1 className="text-xl font-bold text-gray-900">Edit Product</h1>
          <p className="text-xs text-gray-400 mt-0.5">Update product metadata — pricing lives on variants</p>
        </div>
      </div>

      {/* Form */}
      <ProductForm product={product} onSubmit={handleSubmit} loading={updateMut.isPending} />
    </div>
  );
}

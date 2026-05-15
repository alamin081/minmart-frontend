/**
 * Create Product Page — Supports Simple + Variant products
 * After creation, redirect to product detail to manage variants/images
 */
'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ProductForm } from '@/modules/catalog/components';
import { useCreateProduct } from '@/modules/catalog/hooks';
import type { CreateProductRequest } from '@/types/product.types';

export default function CreateProductPage() {
  const router = useRouter();
  const createMut = useCreateProduct();

  const handleSubmit = (data: CreateProductRequest) => {
    createMut.mutate(data, {
      onSuccess: (product) => {
        router.push(`/dashboard/admin/products/${product.id}`);
      },
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push('/dashboard/admin/products')}
          className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
        >
          <ArrowLeft size={18} className="text-gray-500" />
        </button>
        <div>
          <nav className="flex items-center gap-1 text-xs text-gray-400 mb-0.5">
            <Link href="/dashboard/admin/products" className="hover:text-emerald-600">Products</Link>
            <span>/</span>
            <span className="text-gray-600 font-medium">New Product</span>
          </nav>
          <h1 className="text-xl font-bold text-gray-900">Create Product</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Create a simple product or a product with variants
          </p>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-gradient-to-r from-violet-50 to-emerald-50 border border-violet-100 rounded-2xl p-4 flex items-start gap-3">
        <span className="text-xl mt-0.5">💡</span>
        <div>
          <p className="text-sm font-semibold text-gray-800">Simple vs Variant Products</p>
          <p className="text-xs text-gray-500 mt-0.5">
            <strong>Simple Product:</strong> Has one SKU and one price.{' '}
            <strong>Variant Product:</strong> Has multiple variants (e.g., sizes), each with its own SKU and price.
          </p>
        </div>
      </div>

      {/* Form */}
      <ProductForm onSubmit={handleSubmit} loading={createMut.isPending} />
    </div>
  );
}

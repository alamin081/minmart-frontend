'use client';

import { ProductForm } from '@/modules/products/components/ProductForm';

export default function AdminProductsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Products</h1>
      </div>
      <div className="bg-white p-6 rounded-xl shadow-sm border">
        <h2 className="text-lg font-semibold mb-4">Add New Product</h2>
        <ProductForm />
      </div>
    </div>
  );
}

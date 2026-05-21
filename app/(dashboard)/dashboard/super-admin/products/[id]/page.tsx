/**
 * Product Detail Page
 */
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { productApi } from '@/lib/api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import type { Product } from '@/types/product.types';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params?.id);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    productApi.getById(id).then(setProduct).catch((e) => showToast.error(getApiErrorMessage(e))).finally(() => setLoading(false));
  }, [id]);

  const fmt = (n: number) => `৳${n.toLocaleString('en-BD')}`;

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>;
  if (!product) return <div className="text-center py-12 text-gray-500">Product not found</div>;

  return (
    <div className="space-y-6">
      <PageHeader title={product.name}
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard/super-admin' },
          { label: 'Products', href: '/dashboard/super-admin/products' },
          { label: product.name },
        ]}
        actions={
          <Link href={`/dashboard/super-admin/products/${product.id}/edit`}
            className="px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
            Edit Product
          </Link>
        } />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <div className="flex gap-3 flex-wrap">
            <StatusBadge status={product.status} />
            {product.is_featured && <StatusBadge status="FEATURED" variant="info" />}
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500">Description</h3>
            <p className="text-gray-700 mt-1">{product.description || 'No description'}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><p className="text-sm text-gray-500">Price</p><p className="text-lg font-bold text-gray-800">{fmt(product.price)}</p></div>
            {product.discount_price && <div><p className="text-sm text-gray-500">Discount Price</p><p className="text-lg font-bold text-green-600">{fmt(product.discount_price)}</p></div>}
            <div><p className="text-sm text-gray-500">SKU</p><p className="font-medium text-gray-700">{product.sku}</p></div>
            <div><p className="text-sm text-gray-500">Category</p><p className="font-medium text-gray-700">{product.category?.name || '—'}</p></div>
            <div><p className="text-sm text-gray-500">Weight</p><p className="font-medium text-gray-700">{product.weight ? `${product.weight} kg` : '—'}</p></div>
            <div><p className="text-sm text-gray-500">Rating</p><p className="font-medium text-gray-700">⭐ {Number(product.average_rating || 0).toFixed(1)} ({product.total_reviews} reviews)</p></div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Inventory</h3>
          {(() => { const inv = Array.isArray(product.inventory) ? product.inventory[0] : product.inventory; return inv ? (
            <div className="space-y-2">
              <div className="flex justify-between"><span className="text-gray-500">Stock</span><span className="font-medium">{inv.stock}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Reserved</span><span className="font-medium">{inv.reserved_stock}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Available</span><span className="font-bold text-green-600">{inv.stock - inv.reserved_stock}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Status</span><StatusBadge status={inv.status} /></div>
            </div>
          ) : (
            <p className="text-sm text-gray-500">No inventory record</p>
          ); })()}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-400">Created: {new Date(product.created_at).toLocaleDateString()}</p>
            <p className="text-xs text-gray-400">Updated: {new Date(product.updated_at).toLocaleDateString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

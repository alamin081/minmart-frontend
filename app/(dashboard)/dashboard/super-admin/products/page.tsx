/**
 * Products Management — List, search, filter, soft delete, restore
 */
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { SearchInput } from '@/components/shared/SearchInput';
import { Pagination } from '@/components/shared/Pagination';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { productApi } from '@/lib/api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import type { Product } from '@/types/product.types';

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productApi.getAll({ page, limit: 20, search, status: statusFilter || undefined });
      setProducts(Array.isArray(res.data) ? res.data : []);
      setTotalPages(res.meta?.totalPages || 1);
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setLoading(false); }
  }, [page, search, statusFilter]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      await productApi.delete(deleteTarget.id);
      showToast.success('Product deleted');
      setDeleteTarget(null);
      loadProducts();
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setActionLoading(false); }
  };

  const handleRestore = async (id: number) => {
    try {
      await productApi.restore(id);
      showToast.success('Product restored');
      loadProducts();
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
  };

  const fmt = (n: number) => `৳${n.toLocaleString('en-BD')}`;

  const columns = [
    { key: 'id', label: 'ID', className: 'w-16' },
    { key: 'name', label: 'Product', render: (p: Product) => (
      <div>
        <p className="font-medium text-gray-800">{p.name}</p>
        <p className="text-xs text-gray-500">SKU: {p.sku}</p>
      </div>
    )},
    { key: 'price', label: 'Price', render: (p: Product) => (
      <div>
        <p className="font-medium">{fmt(p.price)}</p>
        {p.discount_price && <p className="text-xs text-green-600">{fmt(p.discount_price)}</p>}
      </div>
    )},
    { key: 'category', label: 'Category', render: (p: Product) => p.category?.name || '—' },
    { key: 'rating', label: 'Rating', render: (p: Product) => (
      <span className="text-sm">⭐ {p.average_rating?.toFixed(1) || '0.0'} ({p.total_reviews})</span>
    )},
    { key: 'status', label: 'Status', render: (p: Product) => <StatusBadge status={p.status} /> },
    { key: 'is_featured', label: 'Featured', render: (p: Product) => p.is_featured ? '⭐' : '—' },
    { key: 'actions', label: 'Actions', render: (p: Product) => (
      <div className="flex gap-2">
        <Link href={`/dashboard/super-admin/products/${p.id}/edit`}
          className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors">Edit</Link>
        <button onClick={(e) => { e.stopPropagation(); setDeleteTarget(p); }}
          className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors">Delete</button>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Products" description="Manage your product catalog"
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard/super-admin' }, { label: 'Products' }]}
        actions={
          <Link href="/dashboard/super-admin/products/create"
            className="px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
            + Add Product
          </Link>
        } />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchInput placeholder="Search products..." onSearch={(v) => { setSearch(v); setPage(1); }} />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white">
          <option value="">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      <DataTable columns={columns} data={products} loading={loading} keyExtractor={(p) => p.id}
        emptyMessage="No products found"
        onRowClick={(p) => router.push(`/dashboard/super-admin/products/${p.id}`)} />

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      <ConfirmDialog open={!!deleteTarget} title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This is a soft delete and can be restored.`}
        confirmText="Delete" variant="danger" loading={actionLoading}
        onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}

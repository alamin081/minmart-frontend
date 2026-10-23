/**
 * Super Admin Products Page — Full product list with filters, sorting, pagination, bulk actions
 * Reuses the same catalog module components as Admin with basePath for super-admin routing.
 * Pricing comes from product variants
 */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Package, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import { useProducts, useDeleteProduct, useRestoreProduct, useBulkProductAction } from '@/modules/catalog/hooks';
import { ProductTable } from '@/modules/catalog/components/ProductList/ProductTable';
import { ProductFilters } from '@/modules/catalog/components/ProductList/ProductFilters';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import type { Product, ProductFilterQuery } from '@/types/product.types';

const BASE_PATH = '/dashboard/super-admin';

export default function SuperAdminProductsPage() {
  // ── Filter State ──
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [tagsFilter, setTagsFilter] = useState<string[]>([]);
  const [featuredFilter, setFeaturedFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');

  // ── Selection State ──
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // ── Build Query ──
  const filters: ProductFilterQuery = {
    page,
    limit: perPage,
    sortBy,
    sortOrder,
    ...(search && { search }),
    ...(statusFilter && { status: statusFilter }),
    ...(categoryFilter && { category_id: Number(categoryFilter) }),
    ...(tagsFilter.length > 0 && { tags: tagsFilter.join(',') }),
    ...(featuredFilter && { is_featured: featuredFilter }),
  };

  const { data, isLoading, error } = useProducts(filters);
  const deleteMut = useDeleteProduct();
  const restoreMut = useRestoreProduct();
  const bulkMut = useBulkProductAction();

  const products: Product[] = data?.data || [];
  const meta = data?.meta;
  const totalPages = meta?.totalPages || 1;
  const total = meta?.total || 0;

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  // ── Handlers ──
  const handleSortChange = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(field);
      setSortOrder('ASC');
    }
    setPage(1);
  };

  const handleBulk = (action: 'activate' | 'deactivate' | 'delete') => {
    if (selectedIds.length === 0) return;
    bulkMut.mutate({ ids: selectedIds, action }, {
      onSuccess: () => setSelectedIds([]),
    });
  };

  const handlePerPageChange = (n: number) => {
    setPerPage(n);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center shadow-lg shadow-violet-200">
              <Package className="text-white" size={22} />
            </div>
            Product Catalog
          </h1>
          <p className="text-sm text-gray-400 mt-1 ml-[52px]">
            {total} products · Prices from variants only
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`${BASE_PATH}/products/trash`}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-all"
          >
            <Trash2 size={16} /> Trash
          </Link>
          <Link
            href={`${BASE_PATH}/products/new`}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-violet-500 text-white rounded-xl text-sm font-bold hover:from-violet-700 hover:to-violet-600 transition-all shadow-lg shadow-violet-200"
          >
            <Plus size={18} /> New Product
          </Link>
        </div>
      </div>

      {/* Filters */}
      <ProductFilters
        search={search}
        onSearchChange={(s) => { setSearch(s); setPage(1); }}
        status={statusFilter}
        onStatusChange={(s) => { setStatusFilter(s); setPage(1); }}
        categoryId={categoryFilter}
        onCategoryChange={(c) => { setCategoryFilter(c); setPage(1); }}
        tags={tagsFilter}
        onTagsChange={(t) => { setTagsFilter(t); setPage(1); }}
        isFeatured={featuredFilter}
        onFeaturedChange={(f) => { setFeaturedFilter(f); setPage(1); }}
        perPage={perPage}
        onPerPageChange={handlePerPageChange}
        selectedCount={selectedIds.length}
        onBulkActivate={() => handleBulk('activate')}
        onBulkDeactivate={() => handleBulk('deactivate')}
        onBulkDelete={() => handleBulk('delete')}
      />

      {/* Table */}
      <ProductTable
        products={products}
        loading={isLoading}
        error={error ? 'Failed to load products' : undefined}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
        onDelete={(p) => setDeleteTarget(p)}
        onRestore={(id) => restoreMut.mutate(id)}
        basePath={BASE_PATH}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-gray-400">
            Page {page} of {totalPages} ({total} items)
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page <= 1}
              className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let n: number;
              if (totalPages <= 5) n = i + 1;
              else if (page <= 3) n = i + 1;
              else if (page >= totalPages - 2) n = totalPages - 4 + i;
              else n = page - 2 + i;
              return (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  className={`w-9 h-9 rounded-lg text-xs font-semibold transition-colors ${
                    n === page
                      ? 'bg-violet-600 text-white shadow-sm'
                      : 'hover:bg-gray-100 text-gray-500'
                  }`}
                >
                  {n}
                </button>
              );
            })}
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page >= totalPages}
              className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? It will be soft-deleted and can be restored later.`}
        confirmText="Delete"
        variant="danger"
        loading={deleteMut.isPending}
        onConfirm={() => { if (deleteTarget) deleteMut.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) }); }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

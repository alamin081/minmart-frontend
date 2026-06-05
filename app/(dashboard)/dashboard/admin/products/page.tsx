/**
 * Admin Products Page — Product = metadata only (NO price, NO stock)
 * Click product row → Product Detail with Variants tab
 *
 * Phase 2: Added default variant price/size column with unit display
 */
'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useProducts, useDeleteProduct, useRestoreProduct } from '@/modules/catalog/hooks';
import type { Product, ProductFilterQuery } from '@/types/product.types';
import { getDefaultVariant, formatVariantUnit, getCompareDiscount } from '@/types/product.types';
import { VariantDisplay } from '@/components/shared/VariantDisplay';
import {
  Plus, Search, Edit, Trash2, RotateCcw, Eye, Package,
  ChevronLeft, ChevronRight, Tag, Filter,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { TagBadgeList } from '@/components/shared/TagBadge';

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ACTIVE: 'bg-emerald-50 text-emerald-700',
    INACTIVE: 'bg-gray-100 text-gray-500',
    DRAFT: 'bg-amber-50 text-amber-700',
  };
  return (
    <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${map[status] || map.INACTIVE}`}>
      {status}
    </span>
  );
}

export default function AdminProductsPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filters: ProductFilterQuery = {
    page, limit: 15, sortBy: 'created_at', sortOrder: 'DESC',
    ...(search && { search }),
    ...(statusFilter && { status: statusFilter }),
  };

  const { data, isLoading, error } = useProducts(filters);
  const deleteMut = useDeleteProduct();
  const restoreMut = useRestoreProduct();

  const products: Product[] = data?.data || [];
  const meta = data?.meta;
  const totalPages = meta?.totalPages || 1;
  const total = meta?.total || 0;

  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  }, [searchInput]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-200">
              <Package className="text-white" size={22} />
            </div>
            Product Catalog
          </h1>
          <p className="text-sm text-gray-400 mt-1 ml-[52px]">
            {total} products · Master data only — variants hold pricing
          </p>
        </div>
        <Link
          href="/dashboard/admin/products/new"
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-xl text-sm font-bold hover:from-emerald-700 hover:to-emerald-600 transition-all shadow-lg shadow-emerald-200"
        >
          <Plus size={18} /> New Product
        </Link>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <form onSubmit={handleSearch} className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by product name..."
            className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100 transition-all placeholder:text-gray-300"
          />
        </form>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="pl-8 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-emerald-300 appearance-none cursor-pointer"
          >
            <option value="">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Product</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Category</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Default Price / Size</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Variants</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Featured</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Tags</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Status</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-50 animate-pulse">
                    <td className="px-5 py-4"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-gray-100 rounded-xl" /><div className="h-4 bg-gray-100 rounded w-36" /></div></td>
                    <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-20" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-28" /></td>
                    <td className="px-5 py-4"><div className="h-5 bg-gray-100 rounded-full w-8" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-6" /></td>
                    <td className="px-5 py-4"><div className="h-5 bg-gray-100 rounded-full w-16" /></td>
                    <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-20 ml-auto" /></td>
                    <td className="px-5 py-4"><div className="h-5 bg-gray-100 rounded-full w-16" /></td>
                  </tr>
                ))
              ) : error ? (
                <tr><td colSpan={8} className="text-center py-16 text-red-500 text-sm">Failed to load products</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-16">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gray-50 flex items-center justify-center"><Package className="text-gray-300" size={28} /></div>
                  <p className="text-sm font-semibold text-gray-500">No products found</p>
                  <p className="text-xs text-gray-400 mt-1">Create your first product to get started</p>
                </td></tr>
              ) : (
                products.map((p) => {
                  const defaultVariant = getDefaultVariant(p);
                  const variantCount = p.variants?.length || 0;
                  // Build a preview of variant sizes
                  const sizePreview = (p.variants || [])
                    .slice(0, 3)
                    .map((v) => formatVariantUnit(v))
                    .join(', ');
                  const moreSizes = variantCount > 3 ? ` +${variantCount - 3}` : '';

                  return (
                    <tr
                      key={p.id}
                      className="border-b border-gray-50 hover:bg-emerald-50/30 transition-colors cursor-pointer"
                      onClick={() => router.push(`/dashboard/admin/products/${p.id}`)}
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden shrink-0 border border-gray-200">
                            {p.images && p.images.length > 0 ? (
                              <img
                                src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/product-images/file/${p.images[0].id}`}
                                alt={p.name}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Package className="text-gray-300" size={16} />
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-800 truncate max-w-[220px]">{p.name}</p>
                            {p.slug && <p className="text-[11px] text-gray-400">/{p.slug}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm text-gray-600">{p.category?.name || <span className="text-gray-300 italic">None</span>}</span>
                      </td>
                      {/* Default Variant Price/Size */}
                      <td className="px-5 py-4">
                        {defaultVariant ? (
                          <VariantDisplay variant={defaultVariant} showDefault={false} size="sm" />
                        ) : (
                          <span className="text-xs text-gray-300 italic">No variants</span>
                        )}
                      </td>
                      {/* Variant count with size preview */}
                      <td className="px-5 py-4">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <Tag size={13} className="text-violet-400" />
                            <span className="text-sm font-semibold text-violet-600">{variantCount}</span>
                          </div>
                          {sizePreview && (
                            <p className="text-[10px] text-gray-400 mt-0.5 truncate max-w-[140px]">
                              {sizePreview}{moreSizes}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-base">{p.is_featured ? '⭐' : '—'}</span>
                      </td>
                      <td className="px-5 py-4">
                        {p.tags && p.tags.length > 0 ? (
                          <TagBadgeList tags={p.tags.map((t: any) => t.tag || t)} size="sm" maxDisplay={3} />
                        ) : (
                          <span className="text-xs text-gray-300">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4"><StatusBadge status={p.status} /></td>
                      <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/dashboard/admin/products/${p.id}`} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-blue-600 transition-colors"><Eye size={16} /></Link>
                          <Link href={`/dashboard/admin/products/${p.id}/edit`} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-emerald-600 transition-colors"><Edit size={16} /></Link>
                          {p.deleted_at ? (
                            <button onClick={() => restoreMut.mutate(p.id)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-violet-600 transition-colors"><RotateCcw size={16} /></button>
                          ) : (
                            <button onClick={() => setDeleteTarget({ id: p.id, name: p.name })} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
            <span className="text-xs text-gray-400">Page {page} of {totalPages} ({total} items)</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page <= 1} className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition-colors"><ChevronLeft size={16} /></button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let n: number;
                if (totalPages <= 5) n = i + 1;
                else if (page <= 3) n = i + 1;
                else if (page >= totalPages - 2) n = totalPages - 4 + i;
                else n = page - 2 + i;
                return (
                  <button key={n} onClick={() => setPage(n)}
                    className={`w-9 h-9 rounded-lg text-xs font-semibold transition-colors ${n === page ? 'bg-emerald-600 text-white shadow-sm' : 'hover:bg-gray-100 text-gray-500'}`}>{n}</button>
                );
              })}
              <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page >= totalPages} className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition-colors"><ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </div>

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

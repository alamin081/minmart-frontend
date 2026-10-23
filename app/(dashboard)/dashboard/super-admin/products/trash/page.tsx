/**
 * Super Admin Product Trash Page — Lists soft-deleted products with restore capability
 * Mirrors Admin's trash page with super-admin routing
 */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Trash2, RotateCcw, ArrowLeft, ChevronLeft, ChevronRight, Package, Search, AlertCircle, Loader2 } from 'lucide-react';
import { useTrashedProducts, useRestoreFromTrash } from '@/modules/catalog/hooks';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import type { Product } from '@/types/product.types';

const BASE_PATH = '/dashboard/super-admin';

export default function SuperAdminProductTrashPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [restoreTarget, setRestoreTarget] = useState<Product | null>(null);

  const { data, isLoading, error } = useTrashedProducts({
    page,
    limit: 15,
    ...(search && { search }),
  });

  const restoreMut = useRestoreFromTrash();

  const products: Product[] = data?.data || [];
  const meta = data?.meta;
  const totalPages = meta?.totalPages || 1;
  const total = meta?.total || 0;

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTimeAgo = (dateStr?: string) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return '1 day ago';
    if (days < 30) return `${days} days ago`;
    const months = Math.floor(days / 30);
    return months === 1 ? '1 month ago' : `${months} months ago`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Link
              href={`${BASE_PATH}/products`}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600"
            >
              <ArrowLeft size={18} />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-lg shadow-red-200">
                <Trash2 className="text-white" size={20} />
              </div>
              Product Trash
            </h1>
          </div>
          <p className="text-sm text-gray-400 ml-[84px]">
            {total} deleted product{total !== 1 ? 's' : ''} · Restore or permanently remove
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
        <input
          type="text"
          placeholder="Search deleted products..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all"
        />
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-gray-300" size={32} />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-20 text-red-500">
          <AlertCircle size={40} className="mb-3 opacity-50" />
          <p className="text-sm font-medium">Failed to load trashed products</p>
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <Trash2 size={48} className="mb-4 opacity-30" />
          <p className="text-base font-medium">Trash is empty</p>
          <p className="text-sm mt-1">Deleted products will appear here</p>
        </div>
      ) : (
        <>
          {/* Table */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100">
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Deleted</th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                          {product.images?.[0]?.image_url ? (
                            <img
                              src={product.images[0].image_url}
                              alt={product.name}
                              className="w-10 h-10 rounded-lg object-cover"
                            />
                          ) : (
                            <Package size={18} className="text-gray-300" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-700 line-clamp-1">{product.name}</p>
                          <p className="text-xs text-gray-400">ID: {product.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-gray-500">{product.category?.name || '—'}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div>
                        <p className="text-sm text-red-500 font-medium">{getTimeAgo(product.deleted_at)}</p>
                        <p className="text-xs text-gray-400">{formatDate(product.deleted_at)}</p>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setRestoreTarget(product)}
                        disabled={restoreMut.isPending}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors disabled:opacity-50"
                      >
                        <RotateCcw size={14} />
                        Restore
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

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
                          ? 'bg-red-600 text-white shadow-sm'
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
        </>
      )}

      {/* Restore Confirmation */}
      <ConfirmDialog
        open={!!restoreTarget}
        title="Restore Product"
        message={`Are you sure you want to restore "${restoreTarget?.name}"? It will be moved back to the active product catalog.`}
        confirmText="Restore"
        variant="info"
        loading={restoreMut.isPending}
        onConfirm={() => {
          if (restoreTarget) {
            restoreMut.mutate(restoreTarget.id, {
              onSuccess: () => setRestoreTarget(null),
            });
          }
        }}
        onCancel={() => setRestoreTarget(null)}
      />
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { productApi } from '@/lib/api/product.api';
import type { Product, ProductFilterQuery } from '@/types/product.types';
import { getStockStatus } from '@/types/product.types';
import { Plus, Search, Edit, Trash2, RotateCcw, Eye, Package, ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ACTIVE: 'bg-emerald-50 text-emerald-700', INACTIVE: 'bg-gray-100 text-gray-500',
    DRAFT: 'bg-amber-50 text-amber-700', DELETED: 'bg-red-50 text-red-700',
  };
  return <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${map[status] || map.INACTIVE}`}>{status}</span>;
}

function StockBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    IN_STOCK: 'bg-emerald-50 text-emerald-700', LOW_STOCK: 'bg-amber-50 text-amber-700', OUT_OF_STOCK: 'bg-red-50 text-red-700',
  };
  return <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${map[status] || map.OUT_OF_STOCK}`}>{status.replace('_', ' ')}</span>;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params: ProductFilterQuery = { page, limit: 15, sortBy: 'created_at', sortOrder: 'DESC' };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const result = await productApi.getAll(params);
      setProducts(result.data || []);
      setTotalPages(result.meta?.totalPages || 1);
      setTotal(result.meta?.total || 0);
    } catch { /* ignored */ } finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, [page, statusFilter]);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setPage(1); fetchProducts(); };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete "${name}"? It will be soft-deleted.`)) return;
    try {
      await productApi.delete(id);
      toast.success('Product deleted');
      fetchProducts();
    } catch { toast.error('Failed to delete'); }
  };

  const handleRestore = async (id: number) => {
    try {
      await productApi.restore(id);
      toast.success('Product restored');
      fetchProducts();
    } catch { toast.error('Failed to restore'); }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <Package className="text-emerald-600" size={28} /> Product Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">{total} products total</p>
        </div>
        <Link href="/dashboard/admin/products/new"
          className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200">
          <Plus size={18} /> Add Product
        </Link>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <form onSubmit={handleSearch} className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, SKU..."
            className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100" />
        </form>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-emerald-300">
          <option value="">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Product</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">SKU</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Price</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Stock</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Status</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-50 animate-pulse">
                    <td className="px-5 py-4"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-gray-100 rounded-xl" /><div className="h-4 bg-gray-100 rounded w-32" /></div></td>
                    <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-20" /></td>
                    <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-16" /></td>
                    <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-16" /></td>
                    <td className="px-5 py-4"><div className="h-5 bg-gray-100 rounded-full w-16" /></td>
                    <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-20 ml-auto" /></td>
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-16">
                  <div className="text-5xl mb-3">📦</div>
                  <p className="text-sm text-gray-500">No products found</p>
                </td></tr>
              ) : (
                products.map((p) => {
                  const stock = getStockStatus(p.inventory);
                  return (
                    <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-lg">📦</div>
                          <div>
                            <p className="text-sm font-semibold text-gray-800 truncate max-w-[200px]">{p.name}</p>
                            <p className="text-xs text-gray-400">{p.category?.name || 'Uncategorized'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4"><code className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded">{p.sku}</code></td>
                      <td className="px-5 py-4">
                        <div className="text-sm font-semibold text-gray-800">৳{Number(p.price).toLocaleString()}</div>
                        {p.discount_price && <div className="text-xs text-red-500 line-through">৳{Number(p.discount_price).toLocaleString()}</div>}
                      </td>
                      <td className="px-5 py-4"><StockBadge status={stock} /></td>
                      <td className="px-5 py-4"><StatusBadge status={p.status} /></td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/products/${p.id}`} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-blue-600 transition-colors"><Eye size={16} /></Link>
                          <Link href={`/dashboard/admin/products/${p.id}/edit`} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-emerald-600 transition-colors"><Edit size={16} /></Link>
                          {p.deleted_at ? (
                            <button onClick={() => handleRestore(p.id)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-violet-600 transition-colors"><RotateCcw size={16} /></button>
                          ) : (
                            <button onClick={() => handleDelete(p.id, p.name)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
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
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page <= 1}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={16} /></button>
              <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page >= totalPages}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

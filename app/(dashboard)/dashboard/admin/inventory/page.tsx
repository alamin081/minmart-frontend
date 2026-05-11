'use client';

import { useState, useEffect } from 'react';
import { productApi } from '@/lib/api/product.api';
import { inventoryApi } from '@/lib/api/inventory.api';
import type { Product, Inventory, UpdateInventoryRequest } from '@/types/product.types';
import { getStockStatus, getAvailableStock } from '@/types/product.types';
import { Warehouse, AlertTriangle, Package, TrendingDown, Search, X, Save, ChevronLeft, ChevronRight, ArrowUpDown, Minus, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

type StockFilter = 'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

// ─── Update Stock Modal ──────────────────────────────────
function StockModal({ product, inventory, onClose, onSaved }: {
  product: Product; inventory: Inventory; onClose: () => void; onSaved: () => void;
}) {
  const [stock, setStock] = useState(inventory.stock);
  const [threshold, setThreshold] = useState(inventory.low_stock_threshold);
  const [saving, setSaving] = useState(false);

  const available = stock - inventory.reserved_stock;
  const belowThreshold = available <= threshold;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (stock < 0) { toast.error('Stock cannot be negative'); return; }
    if (stock < inventory.reserved_stock) { toast.error(`Stock cannot be less than reserved stock (${inventory.reserved_stock})`); return; }
    setSaving(true);
    try {
      const data: UpdateInventoryRequest = { stock };
      if (threshold !== inventory.low_stock_threshold) data.status = available <= 0 ? 'OUT_OF_STOCK' : available <= threshold ? 'LOW_STOCK' : 'IN_STOCK';
      await inventoryApi.update(inventory.id, data);
      toast.success('Stock updated');
      onSaved();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update');
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-800">Update Stock</h2>
            <p className="text-xs text-gray-400 mt-0.5">{product.name} ({product.sku})</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Current Stock Display */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-blue-50 rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-blue-700">{inventory.stock}</div>
              <div className="text-[10px] text-blue-500 mt-0.5">Total Stock</div>
            </div>
            <div className="bg-amber-50 rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-amber-700">{inventory.reserved_stock}</div>
              <div className="text-[10px] text-amber-500 mt-0.5">Reserved</div>
            </div>
            <div className="bg-emerald-50 rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-emerald-700">{Math.max(0, inventory.stock - inventory.reserved_stock)}</div>
              <div className="text-[10px] text-emerald-500 mt-0.5">Available</div>
            </div>
          </div>

          {/* Stock Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">New Stock Quantity</label>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setStock(Math.max(inventory.reserved_stock, stock - 1))}
                className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center hover:bg-gray-50"><Minus size={16} /></button>
              <input type="number" value={stock} onChange={(e) => setStock(Number(e.target.value))} min={inventory.reserved_stock}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-center text-lg font-bold focus:outline-none focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100" />
              <button type="button" onClick={() => setStock(stock + 1)}
                className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center hover:bg-gray-50"><Plus size={16} /></button>
            </div>
            <div className="flex justify-between mt-2">
              <button type="button" onClick={() => setStock(stock + 10)} className="text-xs text-emerald-600 hover:underline">+10</button>
              <button type="button" onClick={() => setStock(stock + 50)} className="text-xs text-emerald-600 hover:underline">+50</button>
              <button type="button" onClick={() => setStock(stock + 100)} className="text-xs text-emerald-600 hover:underline">+100</button>
            </div>
          </div>

          {/* Warning */}
          {belowThreshold && (
            <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-xl">
              <AlertTriangle size={16} className="text-amber-600 flex-shrink-0" />
              <p className="text-xs text-amber-700">Available stock ({available}) will be below threshold ({threshold})</p>
            </div>
          )}

          {stock < inventory.reserved_stock && (
            <div className="flex items-center gap-2 p-3 bg-red-50 rounded-xl">
              <AlertTriangle size={16} className="text-red-600 flex-shrink-0" />
              <p className="text-xs text-red-700">Cannot set stock below reserved amount ({inventory.reserved_stock})</p>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={saving || stock < inventory.reserved_stock}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 disabled:bg-gray-300 shadow-lg shadow-emerald-200">
              <Save size={15} /> {saving ? 'Saving...' : 'Update Stock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────
export default function AdminInventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StockFilter>('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [modal, setModal] = useState<{ product: Product; inventory: Inventory } | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = { page, limit: 20, sortBy: 'created_at', sortOrder: 'DESC' };
      if (search) params.search = search;
      if (filter === 'IN_STOCK') params.in_stock = 'true';
      // For LOW_STOCK and OUT_OF_STOCK we filter client-side after fetching
      const result = await productApi.getAll(params as any);
      let data = result.data || [];

      // Client-side filter for stock status
      if (filter === 'LOW_STOCK') data = data.filter((p: Product) => getStockStatus(p.inventory) === 'LOW_STOCK');
      if (filter === 'OUT_OF_STOCK') data = data.filter((p: Product) => getStockStatus(p.inventory) === 'OUT_OF_STOCK');

      setProducts(data);
      setTotalPages(result.meta?.totalPages || 1);
      setTotal(result.meta?.total || 0);
    } catch { /* ignored */ } finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, [page, filter]);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setPage(1); fetchProducts(); };

  // Stats
  const stats = {
    total: products.length,
    inStock: products.filter((p) => getStockStatus(p.inventory) === 'IN_STOCK').length,
    lowStock: products.filter((p) => getStockStatus(p.inventory) === 'LOW_STOCK').length,
    outOfStock: products.filter((p) => getStockStatus(p.inventory) === 'OUT_OF_STOCK').length,
  };

  const filterTabs: { key: StockFilter; label: string; count: number; color: string }[] = [
    { key: 'ALL', label: 'All', count: stats.total, color: 'text-gray-600 bg-gray-50' },
    { key: 'IN_STOCK', label: 'In Stock', count: stats.inStock, color: 'text-emerald-600 bg-emerald-50' },
    { key: 'LOW_STOCK', label: 'Low Stock', count: stats.lowStock, color: 'text-amber-600 bg-amber-50' },
    { key: 'OUT_OF_STOCK', label: 'Out of Stock', count: stats.outOfStock, color: 'text-red-600 bg-red-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <Warehouse className="text-emerald-600" size={28} /> Inventory Dashboard
        </h1>
        <p className="text-sm text-gray-500 mt-1">Monitor and manage stock levels</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Package size={20} className="text-blue-600" /></div>
            <div>
              <div className="text-2xl font-bold text-gray-800">{total}</div>
              <div className="text-xs text-gray-400">Total Products</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center"><Package size={20} className="text-emerald-600" /></div>
            <div>
              <div className="text-2xl font-bold text-emerald-600">{stats.inStock}</div>
              <div className="text-xs text-gray-400">In Stock</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><AlertTriangle size={20} className="text-amber-600" /></div>
            <div>
              <div className="text-2xl font-bold text-amber-600">{stats.lowStock}</div>
              <div className="text-xs text-gray-400">Low Stock</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center"><TrendingDown size={20} className="text-red-600" /></div>
            <div>
              <div className="text-2xl font-bold text-red-600">{stats.outOfStock}</div>
              <div className="text-xs text-gray-400">Out of Stock</div>
            </div>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <form onSubmit={handleSearch} className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..."
            className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-emerald-300" />
        </form>
        <div className="flex bg-white rounded-xl border border-gray-200 overflow-hidden">
          {filterTabs.map((tab) => (
            <button key={tab.key} onClick={() => { setFilter(tab.key); setPage(1); }}
              className={`px-4 py-2.5 text-xs font-semibold transition-colors ${filter === tab.key ? tab.color : 'text-gray-400 hover:text-gray-600'}`}>
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Product</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">SKU</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Total Stock</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Reserved</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Available</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Status</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-50 animate-pulse">
                    <td className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-32" /></td>
                    <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-20" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-10 mx-auto" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-10 mx-auto" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-10 mx-auto" /></td>
                    <td className="px-5 py-4"><div className="h-5 bg-gray-100 rounded-full w-16 mx-auto" /></td>
                    <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-16 ml-auto" /></td>
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-16">
                  <div className="text-5xl mb-3">📊</div>
                  <p className="text-sm text-gray-500">No inventory data found</p>
                </td></tr>
              ) : (
                products.map((p) => {
                  const inv = Array.isArray(p.inventory) ? p.inventory[0] : p.inventory;
                  const stock = getStockStatus(p.inventory);
                  const avail = getAvailableStock(p.inventory);
                  const statusColors: Record<string, string> = {
                    IN_STOCK: 'bg-emerald-50 text-emerald-700',
                    LOW_STOCK: 'bg-amber-50 text-amber-700',
                    OUT_OF_STOCK: 'bg-red-50 text-red-700',
                  };

                  return (
                    <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="text-sm font-semibold text-gray-800 truncate max-w-[200px]">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.category?.name || '—'}</p>
                      </td>
                      <td className="px-5 py-3.5"><code className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded">{p.sku}</code></td>
                      <td className="px-5 py-3.5 text-center text-sm font-bold text-gray-800">{inv?.stock ?? 0}</td>
                      <td className="px-5 py-3.5 text-center text-sm text-amber-600 font-medium">{inv?.reserved_stock ?? 0}</td>
                      <td className="px-5 py-3.5 text-center">
                        <span className={`text-sm font-bold ${avail <= 0 ? 'text-red-600' : avail <= (inv?.low_stock_threshold || 10) ? 'text-amber-600' : 'text-emerald-600'}`}>
                          {avail}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${statusColors[stock]}`}>
                          {stock.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {inv ? (
                          <button onClick={() => setModal({ product: p, inventory: inv })}
                            className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold hover:bg-emerald-100 transition-colors">
                            <ArrowUpDown size={12} className="inline mr-1" /> Update
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">No inventory</span>
                        )}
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
            <span className="text-xs text-gray-400">Page {page} of {totalPages}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page <= 1}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={16} /></button>
              <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page >= totalPages}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <StockModal product={modal.product} inventory={modal.inventory}
          onClose={() => setModal(null)} onSaved={() => { setModal(null); fetchProducts(); }} />
      )}
    </div>
  );
}

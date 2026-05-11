/**
 * Inventory Management — View/update stock by product
 */
'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { SearchInput } from '@/components/shared/SearchInput';
import { Pagination } from '@/components/shared/Pagination';
import { productApi, inventoryApi } from '@/lib/api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import type { Product } from '@/types/product.types';

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [stockValue, setStockValue] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productApi.getAll({ page, limit: 20, search });
      setProducts(Array.isArray(res.data) ? res.data : []);
      setTotalPages(res.meta?.totalPages || 1);
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const handleUpdateStock = async (product: Product) => {
    const inv = Array.isArray(product.inventory) ? product.inventory[0] : product.inventory;
    if (!inv) {
      // Create inventory
      setSaving(true);
      try {
        await inventoryApi.create({ product_id: product.id, stock: parseInt(stockValue) || 0 });
        showToast.success('Inventory created');
        setEditId(null);
        load();
      } catch (e) { showToast.error(getApiErrorMessage(e)); }
      finally { setSaving(false); }
    } else {
      setSaving(true);
      try {
        await inventoryApi.update(inv.id, { stock: parseInt(stockValue) || 0 });
        showToast.success('Stock updated');
        setEditId(null);
        load();
      } catch (e) { showToast.error(getApiErrorMessage(e)); }
      finally { setSaving(false); }
    }
  };

  const columns = [
    { key: 'id', label: 'ID', className: 'w-16' },
    { key: 'name', label: 'Product', render: (p: Product) => (
      <div><p className="font-medium text-gray-800">{p.name}</p><p className="text-xs text-gray-500">SKU: {p.sku}</p></div>
    )},
    { key: 'stock', label: 'Stock', render: (p: Product) => {
      if (editId === p.id) {
        return (
          <div className="flex items-center gap-2">
            <input type="number" min="0" value={stockValue} onChange={(e) => setStockValue(e.target.value)}
              className="w-20 px-2 py-1 border border-gray-300 rounded text-sm" autoFocus />
            <button onClick={() => handleUpdateStock(p)} disabled={saving}
              className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200">Save</button>
            <button onClick={() => setEditId(null)}
              className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200">Cancel</button>
          </div>
        );
      }
      const inv = Array.isArray(p.inventory) ? p.inventory[0] : p.inventory;
      return (
        <button onClick={() => { setEditId(p.id); setStockValue(String(inv?.stock ?? 0)); }}
          className="font-medium text-blue-600 hover:underline">{inv?.stock ?? '—'}</button>
      );
    }},
    { key: 'reserved', label: 'Reserved', render: (p: Product) => { const inv = Array.isArray(p.inventory) ? p.inventory[0] : p.inventory; return inv?.reserved_stock ?? '—'; } },
    { key: 'available', label: 'Available', render: (p: Product) => {
      const inv = Array.isArray(p.inventory) ? p.inventory[0] : p.inventory;
      if (!inv) return '—';
      const avail = inv.stock - inv.reserved_stock;
      return <span className={`font-bold ${avail <= (inv.low_stock_threshold || 10) ? 'text-red-600' : 'text-green-600'}`}>{avail}</span>;
    }},
    { key: 'threshold', label: 'Threshold', render: (p: Product) => { const inv = Array.isArray(p.inventory) ? p.inventory[0] : p.inventory; return inv?.low_stock_threshold ?? '—'; } },
    { key: 'inv_status', label: 'Status', render: (p: Product) => { const inv = Array.isArray(p.inventory) ? p.inventory[0] : p.inventory; return inv ? <StatusBadge status={inv.status} /> : <span className="text-gray-400">—</span>; } },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Inventory" description="Manage product stock levels"
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard/super-admin' }, { label: 'Inventory' }]} />
      <SearchInput placeholder="Search products..." onSearch={(v) => { setSearch(v); setPage(1); }} />
      <DataTable columns={columns} data={products} loading={loading} keyExtractor={(p) => p.id} emptyMessage="No products found" />
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}

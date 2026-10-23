/**
 * Variant Stock Detail — Full stock visibility for a single variant
 * KPI cards + warehouse breakdown + stock operations + movement history
 */
'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useVariantStock, useStockMovements, useRestock, useAdjustStock, useTransferStock } from '@/modules/inventory/hooks';
import { useWarehouses } from '@/modules/inventory/hooks';
import { RestockModal, AdjustStockModal, TransferModal } from '@/modules/inventory/components';
import {
  ArrowLeft, PackagePlus, Settings2, ArrowRightLeft,
  Loader2, AlertCircle, Package, Warehouse, TrendingDown,
  ShieldAlert, Clock, Activity,
} from 'lucide-react';

type Modal = 'restock' | 'adjust' | 'transfer' | null;

export default function VariantStockPage() {
  const { variantId } = useParams<{ variantId: string }>();
  const router = useRouter();
  const vid = Number(variantId);
  const { data: stock, isLoading } = useVariantStock(vid || null);
  const { data: movements } = useStockMovements(vid || null, 20);
  const { data: warehouses } = useWarehouses();
  const restockMut = useRestock();
  const adjustMut = useAdjustStock();
  const transferMut = useTransferStock();
  const [modal, setModal] = useState<Modal>(null);

  if (isLoading) {
    return <div className="flex items-center justify-center py-32"><Loader2 className="animate-spin text-gray-400" size={24} /></div>;
  }

  if (!stock) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <AlertCircle className="text-red-400 mb-3" size={32} />
        <h2 className="text-lg font-bold text-gray-800">Variant not found</h2>
        <button onClick={() => router.back()} className="mt-4 text-sm text-blue-600 hover:underline">← Go back</button>
      </div>
    );
  }

  const statusColor = (s: string) => s === 'IN_STOCK' ? 'bg-emerald-50 text-emerald-700' : s === 'LOW_STOCK' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700';
  const typeColor = (t: string) => ({ RESTOCK: 'text-emerald-600 bg-emerald-50', RESERVE: 'text-amber-600 bg-amber-50', CONFIRM: 'text-blue-600 bg-blue-50', RELEASE: 'text-violet-600 bg-violet-50', ADJUSTMENT: 'text-gray-600 bg-gray-100' }[t] || 'text-gray-600 bg-gray-100');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50"><ArrowLeft size={18} className="text-gray-500" /></button>
          <div>
            <nav className="flex items-center gap-1 text-xs text-gray-400 mb-0.5">
              <Link href="/dashboard/super-admin/inventory" className="hover:text-blue-600">Inventory</Link><span>/</span>
              <span className="text-gray-600 font-medium">Variant #{vid}</span>
            </nav>
            <h1 className="text-xl font-bold text-gray-900">Variant Stock Detail</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setModal('restock')} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-200 hover:from-blue-700 hover:to-blue-600 transition-all"><PackagePlus size={16} /> Restock</button>
          <button onClick={() => setModal('adjust')} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-600 to-amber-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-amber-200 hover:from-amber-700 hover:to-amber-600 transition-all"><Settings2 size={16} /> Adjust</button>
          <button onClick={() => setModal('transfer')} disabled={!warehouses || warehouses.length < 2} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:from-indigo-700 hover:to-indigo-600 disabled:from-gray-300 disabled:to-gray-300 disabled:shadow-none transition-all"><ArrowRightLeft size={16} /> Transfer</button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-200"><Package className="text-white" size={20} /></div>
            <span className="text-2xl font-bold text-gray-900">{stock.total_stock.toLocaleString()}</span>
          </div>
          <p className="text-sm font-semibold text-gray-600">Total Stock</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-200"><ShieldAlert className="text-white" size={20} /></div>
            <span className="text-2xl font-bold text-gray-900">{stock.reserved.toLocaleString()}</span>
          </div>
          <p className="text-sm font-semibold text-gray-600">Reserved</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-200"><TrendingDown className="text-white" size={20} /></div>
            <span className={`text-2xl font-bold ${stock.available <= 0 ? 'text-red-600' : 'text-gray-900'}`}>{stock.available.toLocaleString()}</span>
          </div>
          <p className="text-sm font-semibold text-gray-600">Available</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center shadow-lg shadow-violet-200"><Warehouse className="text-white" size={20} /></div>
            <span className="text-2xl font-bold text-gray-900">{stock.warehouses.length}</span>
          </div>
          <p className="text-sm font-semibold text-gray-600">Warehouses</p>
        </div>
      </div>

      {/* Warehouse Breakdown */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Warehouse Breakdown</h3>
        </div>
        {stock.warehouses.length === 0 ? (
          <div className="p-12 text-center"><Warehouse className="mx-auto text-gray-300 mb-3" size={28} /><p className="text-sm text-gray-500">No warehouse stock records</p></div>
        ) : (
          <table className="w-full">
            <thead><tr className="border-b border-gray-100">
              <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Warehouse</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Stock</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Reserved</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Available</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Status</th>
            </tr></thead>
            <tbody>
              {stock.warehouses.map((w: { warehouse_id: number; warehouse_name: string; stock: number; reserved: number; available: number; status: string }) => (
                <tr key={w.warehouse_id} className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors">
                  <td className="px-5 py-3.5"><div className="flex items-center gap-2"><Warehouse size={14} className="text-blue-400" /><span className="text-sm font-semibold text-gray-800">{w.warehouse_name}</span></div></td>
                  <td className="px-5 py-3.5 text-sm font-bold text-gray-800">{w.stock.toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-sm text-amber-600 font-semibold">{w.reserved.toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-sm font-bold text-gray-800">{w.available.toLocaleString()}</td>
                  <td className="px-5 py-3.5"><span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${statusColor(w.status)}`}>{w.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Stock Movement History */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2"><Activity size={16} className="text-indigo-500" /> Recent Movements</h3>
          <span className="text-xs text-gray-400">{movements?.length || 0} records</span>
        </div>
        {!movements || movements.length === 0 ? (
          <div className="p-12 text-center"><Clock className="mx-auto text-gray-300 mb-3" size={28} /><p className="text-sm text-gray-500">No movements yet</p></div>
        ) : (
          <table className="w-full">
            <thead><tr className="border-b border-gray-100">
              <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Type</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Qty</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Before → After</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Warehouse</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Notes</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Date</th>
            </tr></thead>
            <tbody>
              {movements.map((m: { id: number; type: string; quantity: number; stock_before: number; stock_after: number; warehouse?: { name: string }; notes?: string; created_at: string }) => (
                <tr key={m.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="px-5 py-3"><span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${typeColor(m.type)}`}>{m.type}</span></td>
                  <td className="px-5 py-3 text-sm font-bold text-gray-800">{m.type === 'RESTOCK' ? '+' : ''}{m.quantity}</td>
                  <td className="px-5 py-3 text-xs text-gray-500 font-mono">{m.stock_before} → {m.stock_after}</td>
                  <td className="px-5 py-3 text-sm text-gray-600">{m.warehouse?.name || '—'}</td>
                  <td className="px-5 py-3 text-xs text-gray-400 max-w-[200px] truncate">{m.notes || '—'}</td>
                  <td className="px-5 py-3 text-xs text-gray-400">{new Date(m.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modals */}
      {modal === 'restock' && warehouses && (
        <RestockModal variantId={vid} variantName={`Variant #${vid}`} warehouses={warehouses}
          onSubmit={(d) => restockMut.mutate(d, { onSuccess: () => setModal(null) })}
          onClose={() => setModal(null)} loading={restockMut.isPending} />
      )}
      {modal === 'adjust' && warehouses && (
        <AdjustStockModal variantId={vid} variantName={`Variant #${vid}`} warehouses={warehouses} availableStock={stock?.available}
          onSubmit={(d) => adjustMut.mutate(d, { onSuccess: () => setModal(null) })}
          onClose={() => setModal(null)} loading={adjustMut.isPending} />
      )}
      {modal === 'transfer' && warehouses && (
        <TransferModal variantId={vid} variantName={`Variant #${vid}`} warehouses={warehouses} availableStock={stock?.available}
          onSubmit={(d) => transferMut.mutate(d, { onSuccess: () => setModal(null) })}
          onClose={() => setModal(null)} loading={transferMut.isPending} />
      )}
    </div>
  );
}

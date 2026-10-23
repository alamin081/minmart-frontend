/**
 * BatchTable — Batches with expiry color coding, progress bars, copy-to-clipboard
 */
'use client';

import { memo, useCallback } from 'react';
import { Copy, ChevronLeft, ChevronRight, Layers, ExternalLink, Package, AlertTriangle } from 'lucide-react';
import { calculateExpiryStatus, getDaysUntilExpiry, calculateBatchPercent, formatShortDate, formatRelativeTime, formatStockDisplay, getInventoryImageSrc } from '../../utils/inventory.utils';
import { EXPIRY_STATUS_CONFIG, STOCK_STATUS_CONFIG } from '../../constants/inventory.constants';
import { BatchStatus, ExpiryStatus, type InventoryBatch, type PaginatedResponse } from '../../types/inventory.types';
import toast from 'react-hot-toast';

interface BatchTableProps {
  items: InventoryBatch[];
  meta: PaginatedResponse<InventoryBatch>['meta'];
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
  /** Base dashboard path (e.g. '/dashboard/admin' or '/dashboard/super-admin'). Defaults to '/dashboard/admin'. */
  basePath?: string;
}

const BatchRow = memo(function BatchRow({ b, basePath = '/dashboard/admin' }: { b: InventoryBatch; basePath?: string }) {
  const expiryStatus = calculateExpiryStatus(b.expiry_date);
  const expiryCfg = EXPIRY_STATUS_CONFIG[expiryStatus];
  const daysLeft = getDaysUntilExpiry(b.expiry_date);
  const percent = calculateBatchPercent(b.quantity_remaining, b.quantity_received);
  const isDepleted = b.status === BatchStatus.DEPLETED;
  const isDataError = b.quantity_remaining > b.quantity_received;

  const copyBatch = useCallback(() => {
    navigator.clipboard.writeText(b.batch_number);
    toast.success('Batch number copied!');
  }, [b.batch_number]);

  return (
    <tr className={`border-b border-gray-50 transition-colors ${expiryCfg.rowBg || 'hover:bg-gray-50/50'}`}>
      {/* Batch # */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-sm font-semibold text-gray-800">{b.batch_number}</span>
          <button onClick={copyBatch} className="p-1 text-gray-300 hover:text-violet-600 transition-colors" title="Copy batch number" aria-label="Copy batch number">
            <Copy size={12} />
          </button>
        </div>
      </td>

      {/* Product */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
            {b.variant.product.primaryImageUrl ? (
              <img src={getInventoryImageSrc(b.variant.product.primaryImageUrl)} alt="" className="w-full h-full object-cover" />
            ) : (
              <Package size={14} className="text-gray-300" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-700 truncate">{b.variant.product.name}</p>
            <p className="text-[11px] text-gray-400 font-mono">
              {b.variant.unitDisplay} · SKU: {b.variant.sku}
            </p>
          </div>
        </div>
      </td>

      {/* Supplier */}
      <td className="px-4 py-3">
        <span className="text-sm text-gray-600">{b.supplier?.name ?? <span className="text-gray-300">—</span>}</span>
      </td>

      {/* Received */}
      <td className="px-4 py-3">
        <span className="text-sm text-gray-600" title={formatRelativeTime(b.created_at)}>
          {formatShortDate(b.created_at)}
        </span>
      </td>

      {/* Mfg Date */}
      <td className="px-4 py-3">
        <span className="text-sm text-gray-500">{formatShortDate(b.manufacturing_date)}</span>
      </td>

      {/* Expiry Date — CRITICAL COLUMN */}
      <td className="px-4 py-3">
        {b.expiry_date ? (
          <div className="space-y-0.5">
            <span className={`text-sm font-semibold ${expiryCfg.color}`}>
              {formatShortDate(b.expiry_date)}
            </span>
            {expiryStatus === ExpiryStatus.EXPIRED && (
              <span className={`ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded ${expiryCfg.badgeColor}`}>EXPIRED</span>
            )}
            {(expiryStatus === ExpiryStatus.CRITICAL || expiryStatus === ExpiryStatus.WARNING) && daysLeft !== null && (
              <span className={`ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded ${expiryCfg.badgeColor}`}>{daysLeft}d left</span>
            )}
            {expiryStatus === ExpiryStatus.SAFE && daysLeft !== null && (
              <span className="ml-1.5 text-[10px] text-gray-400">{daysLeft}d left</span>
            )}
          </div>
        ) : (
          <span className="text-sm text-gray-300">—</span>
        )}
      </td>

      {/* Remaining — progress bar + text */}
      <td className="px-4 py-3">
        <div className="space-y-1 min-w-[140px]">
          {/* Progress bar */}
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${isDepleted ? 'bg-gray-300' : expiryCfg.barColor}`}
              style={{ width: `${Math.min(100, percent)}%` }}
            />
          </div>
          {/* Text */}
          <div className="flex items-center gap-1">
            {isDataError && (
              <span title="Data inconsistency: remaining > received"><AlertTriangle size={11} className="text-amber-500 shrink-0" /></span>
            )}
            <span className={`text-xs tabular-nums ${isDepleted ? 'text-gray-400' : 'text-gray-600'}`}>
              {isDepleted
                ? `Fully used (0 remaining)`
                : `${formatStockDisplay(b.quantity_remaining)} / ${formatStockDisplay(b.quantity_received)} · ${percent}%`}
            </span>
          </div>
        </div>
      </td>

      {/* Status */}
      <td className="px-4 py-3">
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
          isDepleted
            ? 'bg-gray-100 text-gray-400 border-gray-200 line-through'
            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
        }`}>
          {b.status}
        </span>
      </td>

      {/* PO */}
      <td className="px-4 py-3">
        {b.purchaseOrderNumber ? (
          <a href={`${basePath}/procurement`} className="text-xs font-medium text-violet-600 hover:text-violet-700 flex items-center gap-0.5">
            {b.purchaseOrderNumber} <ExternalLink size={10} />
          </a>
        ) : (
          <span className="text-sm text-gray-300">—</span>
        )}
      </td>
    </tr>
  );
});

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 8 }).map((_, i) => (
        <tr key={i} className="border-b border-gray-50 animate-pulse">
          <td className="px-4 py-3"><div className="h-3.5 w-28 bg-gray-100 rounded" /></td>
          <td className="px-4 py-3"><div className="flex gap-2"><div className="w-8 h-8 bg-gray-100 rounded-lg" /><div className="space-y-1"><div className="h-3 w-20 bg-gray-100 rounded" /><div className="h-2.5 w-14 bg-gray-100 rounded" /></div></div></td>
          <td className="px-4 py-3"><div className="h-3 w-16 bg-gray-100 rounded" /></td>
          <td className="px-4 py-3"><div className="h-3 w-18 bg-gray-100 rounded" /></td>
          <td className="px-4 py-3"><div className="h-3 w-18 bg-gray-100 rounded" /></td>
          <td className="px-4 py-3"><div className="h-3 w-24 bg-gray-100 rounded" /></td>
          <td className="px-4 py-3"><div className="space-y-1"><div className="h-2 w-full bg-gray-100 rounded-full" /><div className="h-2.5 w-24 bg-gray-100 rounded" /></div></td>
          <td className="px-4 py-3"><div className="h-4 w-14 bg-gray-100 rounded-full" /></td>
          <td className="px-4 py-3"><div className="h-3 w-16 bg-gray-100 rounded" /></td>
        </tr>
      ))}
    </>
  );
}

export function BatchTable({ items, meta, isLoading, onPageChange, onClearFilters, basePath = '/dashboard/admin' }: BatchTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              {['Batch #', 'Product', 'Supplier', 'Received', 'Mfg Date', 'Expiry Date', 'Remaining', 'Status', 'PO #'].map((h) => (
                <th key={h} className="text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <SkeletonRows />
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-16">
                  <Layers size={28} className="mx-auto mb-3 text-gray-200" />
                  <p className="text-sm font-semibold text-gray-500">No batches found</p>
                  <button onClick={onClearFilters} className="mt-2 text-xs font-medium text-violet-600 hover:text-violet-700">Clear Filters</button>
                </td>
              </tr>
            ) : (
              items.map((b) => <BatchRow key={b.id} b={b} basePath={basePath} />)
            )}
          </tbody>
        </table>
      </div>

      {meta.pages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            Showing <span className="font-semibold">{((meta.page - 1) * meta.limit + 1).toLocaleString()}-{Math.min(meta.page * meta.limit, meta.total).toLocaleString()}</span> of <span className="font-semibold">{meta.total.toLocaleString()}</span>
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => onPageChange(meta.page - 1)} disabled={meta.page <= 1} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed" aria-label="Previous"><ChevronLeft size={16} /></button>
            {Array.from({ length: Math.min(meta.pages, 5) }, (_, i) => {
              let pg: number;
              if (meta.pages <= 5) pg = i + 1;
              else if (meta.page <= 3) pg = i + 1;
              else if (meta.page >= meta.pages - 2) pg = meta.pages - 4 + i;
              else pg = meta.page - 2 + i;
              return <button key={pg} onClick={() => onPageChange(pg)} className={`w-8 h-8 rounded-lg text-xs font-semibold ${pg === meta.page ? 'bg-violet-600 text-white' : 'text-gray-500 hover:bg-gray-100'}`}>{pg}</button>;
            })}
            <button onClick={() => onPageChange(meta.page + 1)} disabled={meta.page >= meta.pages} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed" aria-label="Next"><ChevronRight size={16} /></button>
          </div>
        </div>
      )}
    </div>
  );
}

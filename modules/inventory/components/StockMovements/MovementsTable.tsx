/**
 * MovementsTable — Dense log table with colored type badges, stock before/after
 */
'use client';

import { memo } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpDown, ExternalLink } from 'lucide-react';
import { MOVEMENT_TYPE_CONFIG } from '../../constants/inventory.constants';
import { formatStockDisplay, formatMovementQuantityChange, isPositiveMovement, formatFullDate } from '../../utils/inventory.utils';
import type { StockMovement, PaginatedResponse } from '../../types/inventory.types';

interface MovementsTableProps {
  items: StockMovement[];
  meta: PaginatedResponse<StockMovement>['meta'];
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
  /** Base dashboard path (e.g. '/dashboard/admin' or '/dashboard/super-admin'). Defaults to '/dashboard/admin'. */
  basePath?: string;
}

const MovementRow = memo(function MovementRow({ m, basePath = '/dashboard/admin' }: { m: StockMovement; basePath?: string }) {
  const cfg = MOVEMENT_TYPE_CONFIG[m.type];
  const qtyDisplay = formatMovementQuantityChange(m);
  const positive = isPositiveMovement(m.type);
  const reservedChanged = m.reserved_before !== m.reserved_after;

  const refLink = m.reference_type === 'order' && m.reference_id
    ? `${basePath}/orders/${m.reference_id}`
    : m.reference_type === 'purchase_order' && m.reference_id
      ? `${basePath}/procurement/${m.reference_id}`
      : null;

  const refLabel = m.reference_type === 'order'
    ? `Order #${m.reference_id ?? '?'}`
    : m.reference_type === 'purchase_order'
      ? `PO #${m.reference_id ?? '?'}`
      : 'Manual';

  const dateFormatted = new Date(m.created_at).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
  const timeFormatted = new Date(m.created_at).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit',
  });

  return (
    <tr className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors text-sm">
      {/* Date */}
      <td className="px-4 py-2.5 whitespace-nowrap" title={formatFullDate(m.created_at)}>
        <p className="text-gray-700">{dateFormatted}</p>
        <p className="text-[11px] text-gray-400">{timeFormatted}</p>
      </td>

      {/* Type */}
      <td className="px-4 py-2.5">
        <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full border ${cfg.bgColor} ${cfg.color} ${cfg.borderColor}`}>
          {cfg.label}
        </span>
      </td>

      {/* Product */}
      <td className="px-4 py-2.5">
        <span className="text-gray-700">
          {m.variant.product.name} · <span className="text-gray-400">{m.variant.unitDisplay}</span>
        </span>
      </td>

      {/* SKU */}
      <td className="px-4 py-2.5">
        <span className="font-mono text-xs text-gray-400">{m.variant.sku}</span>
      </td>

      {/* Qty Change */}
      <td className="px-4 py-2.5 text-right">
        <span className={`font-bold tabular-nums ${positive ? 'text-emerald-600' : 'text-red-600'}`}>
          {positive ? `${cfg.arrow} ` : `${cfg.arrow} `}{qtyDisplay}
        </span>
      </td>

      {/* Stock Before → After */}
      <td className="px-4 py-2.5 text-right whitespace-nowrap tabular-nums">
        <span className="text-gray-400">{formatStockDisplay(m.stock_before)}</span>
        <span className="text-gray-300 mx-1">→</span>
        <span className="font-semibold text-gray-700">{formatStockDisplay(m.stock_after)}</span>
      </td>

      {/* Reserved Before → After */}
      <td className="px-4 py-2.5 text-right whitespace-nowrap tabular-nums">
        {reservedChanged ? (
          <>
            <span className="text-gray-400">{formatStockDisplay(m.reserved_before)}</span>
            <span className="text-gray-300 mx-1">→</span>
            <span className="font-semibold text-gray-700">{formatStockDisplay(m.reserved_after)}</span>
          </>
        ) : (
          <span className="text-gray-300">—</span>
        )}
      </td>

      {/* Reference */}
      <td className="px-4 py-2.5">
        {refLink ? (
          <a
            href={refLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 hover:text-violet-700 bg-violet-50 px-2 py-0.5 rounded-md border border-violet-200 hover:border-violet-300"
          >
            {refLabel} <ExternalLink size={10} />
          </a>
        ) : (
          <span className="text-xs text-gray-400">{refLabel}</span>
        )}
      </td>

      {/* Notes */}
      <td className="px-4 py-2.5 max-w-[160px]">
        <span
          className="text-xs text-gray-400 truncate block"
          title={m.notes ?? undefined}
        >
          {m.notes ? (m.notes.length > 40 ? `${m.notes.slice(0, 40)}…` : m.notes) : '—'}
        </span>
      </td>

      {/* By */}
      <td className="px-4 py-2.5">
        <span className="text-xs text-gray-400">
          {m.createdByUser?.name ?? <span className="italic text-gray-300">Deleted user</span>}
        </span>
      </td>
    </tr>
  );
});

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 10 }).map((_, i) => (
        <tr key={i} className="border-b border-gray-50 animate-pulse">
          <td className="px-4 py-3"><div className="h-3 w-20 bg-gray-100 rounded" /></td>
          <td className="px-4 py-3"><div className="h-5 w-14 bg-gray-100 rounded-full" /></td>
          <td className="px-4 py-3"><div className="h-3 w-32 bg-gray-100 rounded" /></td>
          <td className="px-4 py-3"><div className="h-3 w-16 bg-gray-100 rounded" /></td>
          <td className="px-4 py-3"><div className="h-3 w-10 bg-gray-100 rounded ml-auto" /></td>
          <td className="px-4 py-3"><div className="h-3 w-20 bg-gray-100 rounded ml-auto" /></td>
          <td className="px-4 py-3"><div className="h-3 w-20 bg-gray-100 rounded ml-auto" /></td>
          <td className="px-4 py-3"><div className="h-5 w-20 bg-gray-100 rounded" /></td>
          <td className="px-4 py-3"><div className="h-3 w-24 bg-gray-100 rounded" /></td>
          <td className="px-4 py-3"><div className="h-3 w-16 bg-gray-100 rounded" /></td>
        </tr>
      ))}
    </>
  );
}

export function MovementsTable({ items, meta, isLoading, onPageChange, onClearFilters, basePath = '/dashboard/admin' }: MovementsTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              {['Date/Time', 'Type', 'Product', 'SKU', 'Qty', 'Stock', 'Reserved', 'Reference', 'Notes', 'By'].map((h) => (
                <th key={h} className="text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <SkeletonRows />
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={10} className="text-center py-16">
                  <ArrowUpDown size={28} className="mx-auto mb-3 text-gray-200" />
                  <p className="text-sm font-semibold text-gray-500">No movements found</p>
                  <button onClick={onClearFilters} className="mt-2 text-xs font-medium text-violet-600 hover:text-violet-700">Clear Filters</button>
                </td>
              </tr>
            ) : (
              items.map((m) => <MovementRow key={m.id} m={m} basePath={basePath} />)
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {meta.pages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            Showing <span className="font-semibold">{((meta.page - 1) * meta.limit + 1).toLocaleString()}-{Math.min(meta.page * meta.limit, meta.total).toLocaleString()}</span> of <span className="font-semibold">{meta.total.toLocaleString()}</span> movements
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

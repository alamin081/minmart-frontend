/**
 * StockTable — Main inventory table with inline threshold editing
 * Uses computeStockState for mission-critical stock calculations.
 */
'use client';

import { useState, useCallback, useRef, useEffect, memo } from 'react';
import {
  Package,
  Pencil,
  ArrowUpDown,
  History,
  ChevronLeft,
  ChevronRight,
  Clock,
} from 'lucide-react';
import { computeStockState, formatStockDisplay, formatRelativeTime, formatFullDate, truncateProductName, getInventoryImageSrc } from '../../utils/inventory.utils';
import { STOCK_STATUS_CONFIG, PRODUCT_NAME_MAX_CHARS } from '../../constants/inventory.constants';
import { useUpdateThreshold } from '../../hooks/useStockMutations';
import type { StockItem, PaginatedResponse } from '../../types/inventory.types';

// ── Props ────────────────────────────────────────────────

interface StockTableProps {
  items: StockItem[];
  meta: PaginatedResponse<StockItem>['meta'];
  isLoading: boolean;
  dataUpdatedAt: number;
  onRestock: (item: StockItem) => void;
  onAdjust: (item: StockItem) => void;
  onPageChange: (page: number) => void;
  /** Base dashboard path (e.g. '/dashboard/admin' or '/dashboard/super-admin'). Defaults to '/dashboard/admin'. */
  basePath?: string;
}

// ── Inline Threshold Editor ──────────────────────────────

function ThresholdCell({ item }: { item: StockItem }) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(item.lowStockThreshold);
  const inputRef = useRef<HTMLInputElement>(null);
  const thresholdMut = useUpdateThreshold();

  // Sync when item updates (but NOT while editing)
  useEffect(() => {
    if (!isEditing) setValue(item.lowStockThreshold);
  }, [item.lowStockThreshold, isEditing]);

  const startEdit = useCallback(() => {
    setIsEditing(true);
    setTimeout(() => inputRef.current?.select(), 0);
  }, []);

  const save = useCallback(() => {
    setIsEditing(false);
    if (value !== item.lowStockThreshold && value >= 0) {
      thresholdMut.mutate({ stockId: item.id, threshold: value });
    } else {
      setValue(item.lowStockThreshold); // revert
    }
  }, [value, item.id, item.lowStockThreshold, thresholdMut]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') save();
      if (e.key === 'Escape') {
        setValue(item.lowStockThreshold);
        setIsEditing(false);
      }
    },
    [save, item.lowStockThreshold],
  );

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="number"
        value={value}
        onChange={(e) => setValue(Math.max(0, Number(e.target.value)))}
        onBlur={save}
        onKeyDown={handleKeyDown}
        min={0}
        className="w-16 px-2 py-1 border border-violet-300 rounded-lg text-sm text-right focus:outline-none focus:ring-2 focus:ring-violet-200"
        aria-label={`Threshold for ${item.variant?.product?.name || 'Unknown Product'}`}
      />
    );
  }

  return (
    <button
      onClick={startEdit}
      className="group/threshold flex items-center gap-1 text-sm text-gray-600 hover:text-violet-600 transition-colors"
      title="Click to edit threshold"
      aria-label={`Edit threshold: ${value}`}
    >
      <span className="tabular-nums">{formatStockDisplay(value)}</span>
      <Pencil
        size={11}
        className="text-gray-300 group-hover/threshold:text-violet-400 transition-colors"
      />
    </button>
  );
}

// ── Single Row ───────────────────────────────────────────

const StockRow = memo(function StockRow({
  item,
  onRestock,
  onAdjust,
  basePath = '/dashboard/admin',
}: {
  item: StockItem;
  onRestock: (item: StockItem) => void;
  onAdjust: (item: StockItem) => void;
  basePath?: string;
}) {
  const { available, status } = computeStockState(
    item.stock,
    item.reservedStock,
    item.lowStockThreshold,
  );
  const statusCfg = STOCK_STATUS_CONFIG[status];
  const { display: productName, isTruncated } = truncateProductName(
    item.variant?.product?.name || 'Unknown Product',
    PRODUCT_NAME_MAX_CHARS,
  );

  // Available stock color
  const availableColor =
    available === 0
      ? 'text-red-600'
      : available <= item.lowStockThreshold
        ? 'text-amber-600'
        : 'text-emerald-600';

  return (
    <tr className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors group">
      {/* Product */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden border border-gray-100">
            {item.variant?.product?.primaryImageUrl ? (
              <img
                src={getInventoryImageSrc(item.variant.product.primaryImageUrl)}
                alt=""
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-sm font-bold text-gray-300">
                {(item.variant?.product?.name || '?').charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p
              className="text-sm font-semibold text-gray-800 truncate"
              title={isTruncated ? item.variant?.product?.name : undefined}
            >
              {productName}
            </p>
            <p className="text-[11px] text-gray-400 font-mono">
              {item.variant.sku}
            </p>
          </div>
        </div>
      </td>

      {/* Variant */}
      <td className="px-4 py-3">
        <span className="text-sm text-gray-600">
          {item.variant.unitDisplay}
          {item.variant.name ? ` ${item.variant.name}` : ''}
        </span>
      </td>

      {/* Physical Stock */}
      <td className="px-4 py-3 text-right">
        <span className="text-sm font-semibold text-gray-700 tabular-nums">
          {formatStockDisplay(item.stock)}
        </span>
      </td>

      {/* Reserved */}
      <td className="px-4 py-3 text-right">
        <span
          className="text-sm text-gray-400 tabular-nums"
          title={`Held for pending orders`}
        >
          {formatStockDisplay(item.reservedStock)}
        </span>
      </td>

      {/* Available — MISSION CRITICAL */}
      <td className="px-4 py-3 text-right">
        <span className={`text-sm font-bold tabular-nums ${availableColor}`}>
          {formatStockDisplay(available)}
        </span>
        {available === 0 && item.reservedStock > 0 && (
          <p className="text-[10px] text-red-400 mt-0.5">
            ({formatStockDisplay(item.reservedStock)} reserved)
          </p>
        )}
      </td>

      {/* Threshold (inline editable) */}
      <td className="px-4 py-3 text-right">
        <ThresholdCell item={item} />
      </td>

      {/* Status Badge */}
      <td className="px-4 py-3">
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border ${statusCfg.bgColor} ${statusCfg.color} ${statusCfg.borderColor}`}
        >
          {statusCfg.icon && <span>{statusCfg.icon}</span>}
          {statusCfg.label}
        </span>
      </td>

      {/* Last Update */}
      <td className="px-4 py-3">
        <span
          className="text-xs text-gray-400"
          title={formatFullDate(item.lastMovementAt)}
        >
          {formatRelativeTime(item.lastMovementAt)}
        </span>
      </td>

      {/* Actions */}
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={() => onRestock(item)}
            className="px-2.5 py-1.5 bg-violet-50 text-violet-700 text-xs font-bold rounded-lg hover:bg-violet-100 transition-colors border border-violet-200"
          >
            Restock
          </button>
          <button
            onClick={() => onAdjust(item)}
            className="px-2.5 py-1.5 text-gray-500 text-xs font-medium rounded-lg hover:bg-gray-100 transition-colors opacity-0 group-hover:opacity-100"
          >
            Adjust
          </button>
          <a
            href={`${basePath}/inventory/movements?sku=${item.variant.sku}`}
            className="p-1.5 text-gray-400 hover:text-violet-600 rounded-lg hover:bg-gray-100 transition-colors opacity-0 group-hover:opacity-100"
            title="View movement history"
          >
            <History size={14} />
          </a>
        </div>
      </td>
    </tr>
  );
});

// ── Skeleton ─────────────────────────────────────────────

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 8 }).map((_, i) => (
        <tr key={i} className="border-b border-gray-50 animate-pulse">
          <td className="px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-xl" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-28 bg-gray-100 rounded" />
                <div className="h-2.5 w-16 bg-gray-100 rounded" />
              </div>
            </div>
          </td>
          <td className="px-4 py-3.5"><div className="h-3.5 w-16 bg-gray-100 rounded" /></td>
          <td className="px-4 py-3.5"><div className="h-3.5 w-10 bg-gray-100 rounded ml-auto" /></td>
          <td className="px-4 py-3.5"><div className="h-3.5 w-8 bg-gray-100 rounded ml-auto" /></td>
          <td className="px-4 py-3.5"><div className="h-3.5 w-10 bg-gray-100 rounded ml-auto" /></td>
          <td className="px-4 py-3.5"><div className="h-3.5 w-10 bg-gray-100 rounded ml-auto" /></td>
          <td className="px-4 py-3.5"><div className="h-5 w-16 bg-gray-100 rounded-full" /></td>
          <td className="px-4 py-3.5"><div className="h-3 w-12 bg-gray-100 rounded" /></td>
          <td className="px-4 py-3.5"><div className="h-7 w-16 bg-gray-100 rounded-lg ml-auto" /></td>
        </tr>
      ))}
    </>
  );
}

// ── Pagination ───────────────────────────────────────────

function Pagination({
  meta,
  onPageChange,
}: {
  meta: PaginatedResponse<StockItem>['meta'];
  onPageChange: (page: number) => void;
}) {
  if (meta.pages <= 1) return null;

  const start = (meta.page - 1) * meta.limit + 1;
  const end = Math.min(meta.page * meta.limit, meta.total);

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
      <p className="text-xs text-gray-500">
        Showing{' '}
        <span className="font-semibold">{formatStockDisplay(start)}-{formatStockDisplay(end)}</span>{' '}
        of <span className="font-semibold">{formatStockDisplay(meta.total)}</span>
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(meta.page - 1)}
          disabled={meta.page <= 1}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </button>
        {Array.from({ length: Math.min(meta.pages, 5) }, (_, i) => {
          let pg: number;
          if (meta.pages <= 5) {
            pg = i + 1;
          } else if (meta.page <= 3) {
            pg = i + 1;
          } else if (meta.page >= meta.pages - 2) {
            pg = meta.pages - 4 + i;
          } else {
            pg = meta.page - 2 + i;
          }
          return (
            <button
              key={pg}
              onClick={() => onPageChange(pg)}
              className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors ${
                pg === meta.page
                  ? 'bg-violet-600 text-white'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              {pg}
            </button>
          );
        })}
        <button
          onClick={() => onPageChange(meta.page + 1)}
          disabled={meta.page >= meta.pages}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

// ── Stale Data Indicator ─────────────────────────────────

function StaleIndicator({ dataUpdatedAt }: { dataUpdatedAt: number }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const minutesAgo = Math.floor((now - dataUpdatedAt) / (1000 * 60));
  if (minutesAgo < 5 || dataUpdatedAt === 0) return null;

  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">
      <Clock size={12} />
      Data may be outdated — last updated {minutesAgo} min ago
    </div>
  );
}

// ── Main Table ───────────────────────────────────────────

export function StockTable({
  items,
  meta,
  isLoading,
  dataUpdatedAt,
  onRestock,
  onAdjust,
  onPageChange,
  basePath = '/dashboard/admin',
}: StockTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Stale indicator */}
      <div className="px-4 pt-3">
        <StaleIndicator dataUpdatedAt={dataUpdatedAt} />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              {[
                { label: 'Product', align: 'left' },
                { label: 'Variant', align: 'left' },
                { label: 'Stock', align: 'right' },
                { label: 'Reserved', align: 'right' },
                { label: 'Available', align: 'right' },
                { label: 'Threshold', align: 'right' },
                { label: 'Status', align: 'left' },
                { label: 'Last Update', align: 'left' },
                { label: 'Actions', align: 'right' },
              ].map((col) => (
                <th
                  key={col.label}
                  className={`text-${col.align} text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-4 py-3`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <SkeletonRows />
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-16">
                  <Package size={32} className="mx-auto mb-3 text-gray-200" />
                  <p className="text-sm font-semibold text-gray-500">No stock items found</p>
                  <p className="text-xs text-gray-400 mt-1">Try adjusting your filters</p>
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <StockRow
                  key={item.id}
                  item={item}
                  onRestock={onRestock}
                  onAdjust={onAdjust}
                  basePath={basePath}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination meta={meta} onPageChange={onPageChange} />
    </div>
  );
}

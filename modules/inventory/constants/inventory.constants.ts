/**
 * Inventory Constants — Named constants, zero magic numbers
 * Mission-critical configuration values.
 */

import { MovementType, StockStatus, ExpiryStatus } from '../types/inventory.types';

/** Auto-refresh intervals */
export const SUMMARY_REFRESH_MS = 2 * 60 * 1000; // 2 minutes
export const LOW_STOCK_REFRESH_MS = 2 * 60 * 1000; // 2 minutes
export const STOCK_TABLE_REFRESH_MS = 5 * 60 * 1000; // 5 minutes
export const STALE_DATA_THRESHOLD_MS = 5 * 60 * 1000; // 5 minutes

/** Search debounce */
export const SEARCH_DEBOUNCE_MS = 400;

/** Threshold inline edit debounce */
export const THRESHOLD_SAVE_DEBOUNCE_MS = 600;

/** Pagination defaults */
export const STOCK_PAGE_SIZE = 25;
export const MOVEMENTS_PAGE_SIZE = 25;
export const BATCHES_PAGE_SIZE = 25;
export const LOW_STOCK_ALERT_LIMIT = 5;

/** Expiry thresholds in days */
export const EXPIRY_CRITICAL_DAYS = 7;
export const EXPIRY_WARNING_DAYS = 30;

/** Product name truncation */
export const PRODUCT_NAME_MAX_CHARS = 25;

/** Notes max length */
export const NOTES_MAX_LENGTH = 500;

/** Movement type display config */
export const MOVEMENT_TYPE_CONFIG: Record<MovementType, {
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  sign: '+' | '-';
  arrow: '↑' | '↓';
}> = {
  [MovementType.RESTOCK]: {
    label: 'Restock', color: 'text-emerald-700', bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200', sign: '+', arrow: '↑',
  },
  [MovementType.RESERVE]: {
    label: 'Reserve', color: 'text-blue-700', bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200', sign: '-', arrow: '↓',
  },
  [MovementType.CONFIRM]: {
    label: 'Confirm', color: 'text-teal-700', bgColor: 'bg-teal-50',
    borderColor: 'border-teal-200', sign: '-', arrow: '↓',
  },
  [MovementType.RELEASE]: {
    label: 'Release', color: 'text-gray-700', bgColor: 'bg-gray-50',
    borderColor: 'border-gray-200', sign: '+', arrow: '↑',
  },
  [MovementType.PURCHASE]: {
    label: 'Purchase', color: 'text-purple-700', bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200', sign: '+', arrow: '↑',
  },
};

/** Stock status display config */
export const STOCK_STATUS_CONFIG: Record<StockStatus, {
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
}> = {
  [StockStatus.IN_STOCK]: {
    label: 'In Stock', color: 'text-emerald-700', bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200', icon: '',
  },
  [StockStatus.LOW_STOCK]: {
    label: 'Low Stock', color: 'text-amber-700', bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200', icon: '⚠️',
  },
  [StockStatus.OUT_OF_STOCK]: {
    label: 'Out of Stock', color: 'text-red-700', bgColor: 'bg-red-50',
    borderColor: 'border-red-200', icon: '●',
  },
};

/** Expiry status display config */
export const EXPIRY_STATUS_CONFIG: Record<ExpiryStatus, {
  label: string;
  color: string;
  bgColor: string;
  badgeColor: string;
  rowBg: string;
  barColor: string;
}> = {
  [ExpiryStatus.EXPIRED]: {
    label: 'Expired', color: 'text-red-800', bgColor: 'bg-red-100',
    badgeColor: 'bg-red-600 text-white', rowBg: 'bg-red-50/50', barColor: 'bg-red-500',
  },
  [ExpiryStatus.CRITICAL]: {
    label: 'Expiring Soon', color: 'text-red-600', bgColor: 'bg-red-50',
    badgeColor: 'bg-red-100 text-red-700', rowBg: 'bg-yellow-50/50', barColor: 'bg-red-400',
  },
  [ExpiryStatus.WARNING]: {
    label: 'Expiring', color: 'text-orange-600', bgColor: 'bg-orange-50',
    badgeColor: 'bg-orange-100 text-orange-700', rowBg: '', barColor: 'bg-orange-400',
  },
  [ExpiryStatus.SAFE]: {
    label: 'Safe', color: 'text-emerald-600', bgColor: 'bg-emerald-50',
    badgeColor: 'bg-emerald-100 text-emerald-700', rowBg: '', barColor: 'bg-emerald-500',
  },
  [ExpiryStatus.NONE]: {
    label: 'No Expiry', color: 'text-gray-400', bgColor: 'bg-gray-50',
    badgeColor: 'bg-gray-100 text-gray-500', rowBg: '', barColor: 'bg-gray-300',
  },
};

/** Adjustment reasons */
export const ADJUSTMENT_REASONS = [
  { value: 'stock_count', label: 'Stock count correction' },
  { value: 'damaged', label: 'Damaged goods' },
  { value: 'expired', label: 'Expired items' },
  { value: 'theft_loss', label: 'Theft or loss' },
  { value: 'system_error', label: 'System error correction' },
  { value: 'other', label: 'Other (requires notes)' },
] as const;

export type AdjustmentReason = typeof ADJUSTMENT_REASONS[number]['value'];

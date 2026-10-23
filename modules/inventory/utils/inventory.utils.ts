/**
 * Inventory Utilities — Pure calculation functions
 * Mission-critical: available_stock = stock - reserved_stock
 * All functions pure, fully typed, no side effects.
 */

import {
  StockStatus,
  ExpiryStatus,
  MovementType,
  type StockMovement,
} from '../types/inventory.types';
import {
  EXPIRY_CRITICAL_DAYS,
  EXPIRY_WARNING_DAYS,
  MOVEMENT_TYPE_CONFIG,
} from '../constants/inventory.constants';

// ── Stock Calculations (MISSION CRITICAL) ────────────────

/**
 * ALWAYS use this to compute available stock.
 * Never trust a stored status field alone.
 */
export function calculateAvailableStock(
  stock: number,
  reservedStock: number,
): number {
  return Math.max(0, stock - reservedStock);
}

/**
 * Derive status from math, never from stored enum.
 * This is the single source of truth for status display.
 */
export function calculateStatus(
  available: number,
  threshold: number,
): StockStatus {
  if (available <= 0) return StockStatus.OUT_OF_STOCK;
  if (available <= threshold) return StockStatus.LOW_STOCK;
  return StockStatus.IN_STOCK;
}

/**
 * Combined: compute available + derive status in one call.
 */
export function computeStockState(
  stock: number,
  reservedStock: number,
  threshold: number,
): { available: number; status: StockStatus } {
  const available = calculateAvailableStock(stock, reservedStock);
  const status = calculateStatus(available, threshold);
  return { available, status };
}

// ── Number Formatting ────────────────────────────────────

/**
 * Format stock count: comma-separated integer, never decimals.
 * Zero is always shown (never blank).
 */
export function formatStockDisplay(count: number): string {
  return Math.floor(count).toLocaleString('en-US');
}

/**
 * Format price: 2 decimal places with currency symbol.
 */
export function formatPrice(amount: number, currency = '৳'): string {
  return `${currency}${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

/**
 * Format percentage: 1 decimal place.
 */
export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

// ── Expiry Calculations ──────────────────────────────────

/**
 * Days until expiry (null if no expiry date set).
 * Negative means already expired.
 */
export function getDaysUntilExpiry(expiryDate: string | null): number | null {
  if (!expiryDate) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  return Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Determine expiry urgency status.
 * EXPIRED | CRITICAL (<7d) | WARNING (<30d) | SAFE | NONE
 */
export function calculateExpiryStatus(
  expiryDate: string | null,
): ExpiryStatus {
  const days = getDaysUntilExpiry(expiryDate);
  if (days === null) return ExpiryStatus.NONE;
  if (days <= 0) return ExpiryStatus.EXPIRED;
  if (days <= EXPIRY_CRITICAL_DAYS) return ExpiryStatus.CRITICAL;
  if (days <= EXPIRY_WARNING_DAYS) return ExpiryStatus.WARNING;
  return ExpiryStatus.SAFE;
}

// ── Batch Calculations ───────────────────────────────────

/**
 * Calculate batch remaining percentage.
 */
export function calculateBatchPercent(
  remaining: number,
  received: number,
): number {
  if (received <= 0) return 0;
  return Math.round((remaining / received) * 100);
}

// ── Movement Formatting ──────────────────────────────────

/**
 * Format movement quantity change with correct +/- sign.
 * RESTOCK/PURCHASE/RELEASE = positive, RESERVE/CONFIRM = negative.
 */
export function formatMovementQuantityChange(
  movement: Pick<StockMovement, 'type' | 'quantity'>,
): string {
  const config = MOVEMENT_TYPE_CONFIG[movement.type];
  return `${config.sign}${formatStockDisplay(movement.quantity)}`;
}

/**
 * Whether this movement type increases or decreases stock.
 */
export function isPositiveMovement(type: MovementType): boolean {
  return [MovementType.RESTOCK, MovementType.RELEASE, MovementType.PURCHASE].includes(type);
}

// ── Date Formatting ──────────────────────────────────────

/**
 * Relative time for < 7 days, absolute for older.
 */
export function formatRelativeTime(dateStr: string | null): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Full formatted date for tooltips.
 */
export function formatFullDate(dateStr: string | null): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Short date format for tables: "Jan 15, 2024"
 */
export function formatShortDate(dateStr: string | null): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// ── Text Helpers ─────────────────────────────────────────

/**
 * Truncate product name with ellipsis.
 */
export function truncateProductName(
  name: string,
  maxLength: number,
): { display: string; isTruncated: boolean } {
  if (!name) return { display: 'Unknown Product', isTruncated: false };
  if (name.length <= maxLength) return { display: name, isTruncated: false };
  return { display: `${name.slice(0, maxLength)}…`, isTruncated: true };
}

/**
 * Generate auto batch number: BATCH-YYYYMMDD-XXXX
 */
export function generateBatchNumber(): string {
  const date = new Date()
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, '');
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `BATCH-${date}-${rand}`;
}

/**
 * Calculate stock after adjustment for live preview.
 */
export function calculateAdjustedStock(
  currentStock: number,
  adjustmentType: 'set' | 'add' | 'remove',
  quantity: number,
): { newStock: number; change: number; isValid: boolean } {
  let newStock: number;
  let change: number;

  switch (adjustmentType) {
    case 'set':
      newStock = quantity;
      change = quantity - currentStock;
      break;
    case 'add':
      newStock = currentStock + quantity;
      change = quantity;
      break;
    case 'remove':
      newStock = currentStock - quantity;
      change = -quantity;
      break;
  }

  return {
    newStock,
    change,
    isValid: newStock >= 0,
  };
}

/**
 * Minutes since a given date (for stale data indicator).
 */
export function minutesSince(dateStr: string): number {
  return Math.floor(
    (Date.now() - new Date(dateStr).getTime()) / (1000 * 60),
  );
}

/**
 * Resolve inventory product image source to absolute URL using NestJS backend port.
 */
export function getInventoryImageSrc(url: string | null | undefined): string {
  if (!url) return '';
  // Absolute URLs (http/https) — return as-is
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  // URLs already containing the API prefix — return as-is to avoid duplication
  const apiBase = process.env.NEXT_PUBLIC_API_URL || '/api/v1';
  const cleanBase = apiBase.endsWith('/') ? apiBase.slice(0, -1) : apiBase;
  if (url.startsWith(cleanBase + '/')) return url;
  // Relative paths — prepend the API base
  const cleanUrl = url.startsWith('/') ? url : `/${url}`;
  return `${cleanBase}${cleanUrl}`;
}

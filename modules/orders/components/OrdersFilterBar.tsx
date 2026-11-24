/**
 * OrdersFilterBar — search, order status, payment status, date range.
 *
 * Presentational: it reports changes upward and holds no filter state
 * of its own. The URL is the single source of truth (OrdersListView).
 */
'use client';

import { SearchInput } from '@/components/shared/SearchInput';
import {
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  type OrderFilters,
  type PaymentStatusFilter,
} from '../types';
import type { OrderStatus } from '@/types/order.types';

interface OrdersFilterBarProps {
  filters: OrderFilters;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: OrderStatus | undefined) => void;
  onPaymentStatusChange: (value: PaymentStatusFilter | undefined) => void;
  onStartDateChange: (value: string | undefined) => void;
  onEndDateChange: (value: string | undefined) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

const SELECT_CLASS =
  'w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition';

export function OrdersFilterBar({
  filters,
  onSearchChange,
  onStatusChange,
  onPaymentStatusChange,
  onStartDateChange,
  onEndDateChange,
  onReset,
  hasActiveFilters,
}: OrdersFilterBarProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-4">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
        <div className="xl:col-span-2">
          {/* SearchInput debounces at 300ms by default. */}
          <SearchInput
            value={filters.search ?? ''}
            placeholder="Search order number, name, email or phone..."
            onSearch={onSearchChange}
          />
        </div>

        <select
          aria-label="Filter by order status"
          className={SELECT_CLASS}
          value={filters.status ?? ''}
          onChange={(e) => onStatusChange((e.target.value || undefined) as OrderStatus | undefined)}
        >
          <option value="">All order statuses</option>
          {ORDER_STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by payment status"
          className={SELECT_CLASS}
          value={filters.payment_status ?? ''}
          onChange={(e) =>
            onPaymentStatusChange((e.target.value || undefined) as PaymentStatusFilter | undefined)
          }
        >
          <option value="">All payment statuses</option>
          {PAYMENT_STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <input
            type="date"
            aria-label="From date"
            className={SELECT_CLASS}
            value={filters.start_date ?? ''}
            max={filters.end_date}
            onChange={(e) => onStartDateChange(e.target.value || undefined)}
          />
          <span className="text-gray-400 text-sm">–</span>
          <input
            type="date"
            aria-label="To date"
            className={SELECT_CLASS}
            value={filters.end_date ?? ''}
            min={filters.start_date}
            onChange={(e) => onEndDateChange(e.target.value || undefined)}
          />
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            Dates follow the Asia/Dhaka business day.
          </p>
          <button
            type="button"
            onClick={onReset}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

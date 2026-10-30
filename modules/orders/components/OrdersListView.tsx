/**
 * ============================================================
 * OrdersListView — shared Orders list for Admin and Super Admin
 * ============================================================
 *
 * The URL query string is the single source of truth for every filter.
 * Nothing is mirrored into component state, so a refresh, a shared
 * link and the browser's back/forward buttons all reproduce the same
 * view, and the React Query key is derived from the same object that
 * is sent to the API.
 */
'use client';

import { useCallback, useMemo } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { getApiErrorMessage } from '@/lib/utils/error';
import { useOrders } from '../hooks';
import { OrdersFilterBar } from './OrdersFilterBar';
import { OrderStatusBadge, PaymentStatusBadge } from './OrderStatusBadges';
import {
  toOrderStatus,
  toPaymentStatusFilter,
  toCalendarDate,
  type OrderFilters,
  type PaymentStatusFilter,
} from '../types';
import type { Order, OrderStatus } from '@/types/order.types';

/** Backend caps limit at 100; stay well inside it. */
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

interface OrdersListViewProps {
  /** Where order rows link to — differs per role. */
  detailBasePath: string;
  title?: string;
  description?: string;
}

/** Read a positive integer from the URL, falling back when nonsense. */
function toPositiveInt(value: string | null, fallback: number, max?: number): number {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) return fallback;
  return max ? Math.min(n, max) : n;
}

function formatDhakaDate(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    timeZone: 'Asia/Dhaka',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatAmount(value: number | string): string {
  return `৳ ${Number(value).toLocaleString('en-BD', { maximumFractionDigits: 2 })}`;
}

export function OrdersListView({
  detailBasePath,
  title = 'Orders',
  description = 'Search, filter and manage customer orders.',
}: OrdersListViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /**
   * Filters parsed from the URL. Every value is narrowed against the
   * backend's accepted set, so a hand-edited or stale link degrades to
   * "no filter" instead of sending something the API would 400 on.
   */
  const filters: OrderFilters = useMemo(
    () => ({
      page: toPositiveInt(searchParams.get('page'), 1),
      limit: toPositiveInt(searchParams.get('limit'), DEFAULT_LIMIT, MAX_LIMIT),
      search: searchParams.get('search')?.trim() || undefined,
      status: toOrderStatus(searchParams.get('status')),
      payment_status: toPaymentStatusFilter(searchParams.get('payment_status')),
      start_date: toCalendarDate(searchParams.get('start_date')),
      end_date: toCalendarDate(searchParams.get('end_date')),
    }),
    [searchParams],
  );

  /**
   * Write filters back to the URL. Any change other than the page
   * itself resets to page 1, because page 7 of the old result set is
   * meaningless against a new one.
   */
  const setParams = useCallback(
    (next: Partial<OrderFilters>, { resetPage = true }: { resetPage?: boolean } = {}) => {
      const params = new URLSearchParams(searchParams.toString());

      for (const [key, value] of Object.entries(next)) {
        if (value === undefined || value === '' || value === null) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      }

      if (resetPage) params.delete('page');

      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  const { data, isPending, isError, error, isFetching } = useOrders(filters);

  const orders = data?.data ?? [];
  const meta = data?.meta;
  const totalPages = meta?.totalPages ?? 1;

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.status ||
      filters.payment_status ||
      filters.start_date ||
      filters.end_date,
  );

  const columns = useMemo(
    () => [
      {
        key: 'order_number',
        label: 'Order',
        render: (o: Order) => (
          <span className="font-medium text-gray-900">{o.order_number}</span>
        ),
      },
      {
        key: 'customer',
        label: 'Customer',
        render: (o: Order) =>
          o.user ? (
            <div className="min-w-0">
              <p className="truncate text-gray-900">{o.user.full_name || 'Customer'}</p>
              <p className="truncate text-xs text-gray-500">{o.user.phone}</p>
            </div>
          ) : (
            <span className="text-gray-400">—</span>
          ),
      },
      {
        key: 'created_at',
        label: 'Date',
        render: (o: Order) => (
          <span className="text-sm text-gray-600">{formatDhakaDate(o.created_at)}</span>
        ),
      },
      {
        key: 'items',
        label: 'Items',
        render: (o: Order) => (
          <span className="text-sm text-gray-600">{o.items?.length ?? '—'}</span>
        ),
      },
      {
        key: 'final_amount',
        label: 'Total',
        render: (o: Order) => (
          <span className="font-medium text-gray-900">{formatAmount(o.final_amount)}</span>
        ),
      },
      {
        // Two independent lifecycles, two badges — never merged.
        key: 'status',
        label: 'Order Status',
        render: (o: Order) => <OrderStatusBadge status={o.status} />,
      },
      {
        key: 'payment_status',
        label: 'Payment Status',
        render: (o: Order) => <PaymentStatusBadge payment={o.payment} />,
      },
      {
        key: 'actions',
        label: '',
        render: (o: Order) => (
          <button
            type="button"
            onClick={() => router.push(`${detailBasePath}/${o.id}`)}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            View
          </button>
        ),
      },
    ],
    [router, detailBasePath],
  );

  return (
    <div className="space-y-2">
      <PageHeader
        title={title}
        description={description}
        actions={
          isFetching && !isPending ? (
            <span className="text-xs text-gray-400">Updating…</span>
          ) : undefined
        }
      />

      <OrdersFilterBar
        filters={filters}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={(search) => setParams({ search: search || undefined })}
        onStatusChange={(status: OrderStatus | undefined) => setParams({ status })}
        onPaymentStatusChange={(payment_status: PaymentStatusFilter | undefined) =>
          setParams({ payment_status })
        }
        onStartDateChange={(start_date) => setParams({ start_date })}
        onEndDateChange={(end_date) => setParams({ end_date })}
        onReset={() =>
          setParams({
            search: undefined,
            status: undefined,
            payment_status: undefined,
            start_date: undefined,
            end_date: undefined,
          })
        }
      />

      {/* DataTable renders its own loading, error and empty states. */}
      <DataTable<Order>
        columns={columns}
        data={orders}
        loading={isPending}
        error={isError ? getApiErrorMessage(error) : undefined}
        emptyMessage={
          hasActiveFilters ? 'No orders match these filters.' : 'No orders yet.'
        }
        keyExtractor={(o) => o.id}
        onRowClick={(o) => router.push(`${detailBasePath}/${o.id}`)}
      />

      <Pagination
        page={filters.page ?? 1}
        totalPages={totalPages}
        onPageChange={(page) => setParams({ page }, { resetPage: false })}
      />
    </div>
  );
}

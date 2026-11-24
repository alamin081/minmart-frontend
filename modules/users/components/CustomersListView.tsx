/**
 * ============================================================
 * CustomersListView — shared Customers list for Admin / Super Admin
 * ============================================================
 *
 * The URL query string is the single source of truth for every filter.
 * Nothing is mirrored into component state, so a refresh, a shared link
 * and the browser's back/forward buttons all reproduce the same view,
 * and the React Query key is derived from the same object that is sent
 * to the API.
 *
 * The role is the one thing the URL does not carry: it is pinned to
 * CUSTOMER_ROLE when the query is built. There is no control for it and
 * no way to widen this screen into a staff listing from the address bar.
 */
'use client';

import { useCallback, useMemo } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { getApiErrorMessage } from '@/lib/utils/error';
import { useCustomers } from '../hooks';
import { CustomersFilterBar } from './CustomersFilterBar';
import {
  CUSTOMER_ROLE,
  toAccountStatus,
  toPositiveInt,
  type Customer,
  type CustomerFilters,
} from '../types';
import type { AccountStatus } from '@/types/api.types';

/** Backend caps limit at 100; stay well inside it. */
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

interface CustomersListViewProps {
  /** Where customer rows link to — differs per role. */
  detailBasePath: string;
  title?: string;
  description?: string;
}

function formatDhakaDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    timeZone: 'Asia/Dhaka',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function CustomersListView({
  detailBasePath,
  title = 'Customers',
  description = 'Search and review customer accounts.',
}: CustomersListViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /**
   * Filters parsed from the URL. Every value is narrowed against the
   * backend's accepted set, so a hand-edited or stale link degrades to
   * "no filter" instead of sending something the API would 400 on.
   */
  const filters: CustomerFilters = useMemo(
    () => ({
      page: toPositiveInt(searchParams.get('page'), 1),
      limit: toPositiveInt(searchParams.get('limit'), DEFAULT_LIMIT, MAX_LIMIT),
      search: searchParams.get('search')?.trim() || undefined,
      status: toAccountStatus(searchParams.get('status')),
      // Fixed, never read from the URL.
      role: CUSTOMER_ROLE,
    }),
    [searchParams],
  );

  /**
   * Write filters back to the URL. Any change other than the page
   * itself resets to page 1, because page 7 of the old result set is
   * meaningless against a new one.
   */
  const setParams = useCallback(
    (next: Partial<CustomerFilters>, { resetPage = true }: { resetPage?: boolean } = {}) => {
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

  const { data, isPending, isError, error, isFetching } = useCustomers(filters);

  const customers = data?.data ?? [];
  const totalPages = data?.meta?.totalPages ?? 1;

  const hasActiveFilters = Boolean(filters.search || filters.status);

  const columns = useMemo(
    () => [
      {
        key: 'full_name',
        label: 'Customer',
        render: (c: Customer) => (
          <div className="min-w-0">
            <p className="truncate font-medium text-gray-900">{c.full_name || 'Unnamed'}</p>
            <p className="truncate text-xs text-gray-500">#{c.id}</p>
          </div>
        ),
      },
      {
        key: 'phone',
        label: 'Phone',
        render: (c: Customer) => <span className="text-gray-700">{c.phone}</span>,
      },
      {
        key: 'email',
        label: 'Email',
        render: (c: Customer) =>
          c.email ? (
            <span className="text-gray-700">{c.email}</span>
          ) : (
            <span className="text-gray-400">—</span>
          ),
      },
      {
        key: 'status',
        label: 'Status',
        render: (c: Customer) => <StatusBadge status={c.status} />,
      },
      {
        key: 'created_at',
        label: 'Joined',
        render: (c: Customer) => (
          <span className="text-sm text-gray-600">{formatDhakaDate(c.created_at)}</span>
        ),
      },
      {
        key: 'actions',
        label: '',
        render: (c: Customer) => (
          <button
            type="button"
            onClick={() => router.push(`${detailBasePath}/${c.id}`)}
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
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

      <CustomersFilterBar
        filters={filters}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={(search) => setParams({ search: search || undefined })}
        onStatusChange={(status: AccountStatus | undefined) => setParams({ status })}
        onReset={() => setParams({ search: undefined, status: undefined })}
      />

      {/* DataTable renders its own loading, error and empty states. */}
      <DataTable<Customer>
        columns={columns}
        data={customers}
        loading={isPending}
        error={isError ? getApiErrorMessage(error) : undefined}
        emptyMessage={
          hasActiveFilters ? 'No customers match these filters.' : 'No customers yet.'
        }
        keyExtractor={(c) => c.id}
        onRowClick={(c) => router.push(`${detailBasePath}/${c.id}`)}
      />

      <Pagination
        page={filters.page ?? 1}
        totalPages={totalPages}
        onPageChange={(page) => setParams({ page }, { resetPage: false })}
      />
    </div>
  );
}

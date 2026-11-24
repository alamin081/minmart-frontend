/**
 * ============================================================
 * CustomerDetailView — shared customer 360 for Admin / Super Admin
 * ============================================================
 *
 * Three independent reads: the profile, the order statistics and the
 * addresses. Each owns its own loading and failure state, so a failed
 * statistics call does not blank the profile, and a failed address
 * call does not look like a customer with no address.
 *
 * The open tab and the order-history page both live in the URL, so a
 * link to "this customer's third page of orders" is shareable.
 */
'use client';

import { useCallback, useMemo } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { getApiErrorMessage } from '@/lib/utils/error';
import { useCustomer, useCustomerStats } from '../hooks';
import { CustomerStatCards } from './CustomerStatCards';
import { CustomerOrdersTab } from './CustomerOrdersTab';
import { CustomerAddressesTab } from './CustomerAddressesTab';
import { CustomerProfileTab } from './CustomerProfileTab';
import { toCustomerTab, toPositiveInt, type CustomerTab } from '../types';

interface CustomerDetailViewProps {
  customerId: number;
  /** The Customers list for this role — breadcrumb and back link. */
  listPath: string;
  /** The Orders section for this role — where order rows link to. */
  ordersBasePath: string;
}

const TABS: ReadonlyArray<{ value: CustomerTab; label: string }> = [
  { value: 'orders', label: 'Orders' },
  { value: 'addresses', label: 'Addresses' },
  { value: 'profile', label: 'Profile' },
];

export function CustomerDetailView({
  customerId,
  listPath,
  ordersBasePath,
}: CustomerDetailViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const tab = toCustomerTab(searchParams.get('tab'));
  const ordersPage = toPositiveInt(searchParams.get('page'), 1);

  const setParam = useCallback(
    (key: string, value: string | number | undefined, { resetPage = false } = {}) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === undefined || value === '') params.delete(key);
      else params.set(key, String(value));
      if (resetPage) params.delete('page');

      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  const customerQuery = useCustomer(customerId);
  const statsQuery = useCustomerStats(customerId);

  const customer = customerQuery.data;

  const breadcrumbs = useMemo(
    () => [
      { label: 'Customers', href: listPath },
      { label: customer?.full_name || `#${customerId}` },
    ],
    [listPath, customer?.full_name, customerId],
  );

  // The profile is the page: without it there is nothing to frame the
  // statistics or the tabs around, so this one failure is terminal.
  if (customerQuery.isPending) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (customerQuery.isError || !customer) {
    return (
      <div className="space-y-4">
        <PageHeader title="Customer" breadcrumbs={[{ label: 'Customers', href: listPath }]} />
        <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
          <p className="text-sm text-red-600">{getApiErrorMessage(customerQuery.error)}</p>
          <button
            type="button"
            onClick={() => customerQuery.refetch()}
            className="mt-3 text-sm font-semibold text-red-700 underline underline-offset-2 hover:text-red-800"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={customer.full_name || `Customer #${customer.id}`}
        description={[customer.phone, customer.email].filter(Boolean).join(' · ')}
        breadcrumbs={breadcrumbs}
        actions={<StatusBadge status={customer.status} />}
      />

      <CustomerStatCards
        stats={statsQuery.data}
        isPending={statsQuery.isPending}
        isError={statsQuery.isError}
        errorMessage={
          statsQuery.isError ? getApiErrorMessage(statsQuery.error) : undefined
        }
        onRetry={() => statsQuery.refetch()}
      />

      <div className="border-b border-gray-200">
        <nav className="-mb-px flex gap-6" aria-label="Customer sections">
          {TABS.map((t) => (
            <button
              key={t.value}
              type="button"
              // Switching tab clears the order-history page: page 3 of
              // the orders list means nothing on the Addresses tab.
              onClick={() => setParam('tab', t.value, { resetPage: true })}
              className={`border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
                tab === t.value
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>

      {tab === 'orders' && (
        <CustomerOrdersTab
          customerId={customer.id}
          ordersBasePath={ordersBasePath}
          page={ordersPage}
          onPageChange={(page) => setParam('page', page)}
        />
      )}

      {tab === 'addresses' && <CustomerAddressesTab customerId={customer.id} />}

      {tab === 'profile' && <CustomerProfileTab customer={customer} />}
    </div>
  );
}

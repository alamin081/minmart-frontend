/**
 * CustomerOrdersTab — this customer's order history.
 *
 * Reads through the orders module's existing useOrders hook with a
 * user_id filter, which is a parameter on GET /orders. There is no
 * per-customer orders endpoint and no second hook: the list, the
 * Orders screen and this tab all go through the same query.
 */
'use client';

import { useRouter } from 'next/navigation';
import { DataTable } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { getApiErrorMessage } from '@/lib/utils/error';
import { useOrders } from '@/modules/orders';
import { OrderStatusBadge, PaymentStatusBadge } from '@/modules/orders';
import type { Order } from '@/types/order.types';

const PAGE_SIZE = 10;

interface CustomerOrdersTabProps {
  customerId: number;
  /** Where an order row links to — differs per role. */
  ordersBasePath: string;
  page: number;
  onPageChange: (page: number) => void;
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

export function CustomerOrdersTab({
  customerId,
  ordersBasePath,
  page,
  onPageChange,
}: CustomerOrdersTabProps) {
  const router = useRouter();

  const { data, isPending, isError, error } = useOrders({
    user_id: customerId,
    page,
    limit: PAGE_SIZE,
  });

  const orders = data?.data ?? [];
  const totalPages = data?.meta?.totalPages ?? 1;

  const columns = [
    {
      key: 'order_number',
      label: 'Order',
      render: (o: Order) => <span className="font-medium text-gray-900">{o.order_number}</span>,
    },
    {
      key: 'created_at',
      label: 'Date',
      render: (o: Order) => (
        <span className="text-sm text-gray-600">{formatDhakaDate(o.created_at)}</span>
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
      // Two independent lifecycles, two badges — never merged. An order
      // can be DELIVERED with no payment row (COD), or PENDING with a
      // SUCCESS payment.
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
          onClick={() => router.push(`${ordersBasePath}/${o.id}`)}
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          View
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-2">
      <DataTable<Order>
        columns={columns}
        data={orders}
        loading={isPending}
        error={isError ? getApiErrorMessage(error) : undefined}
        emptyMessage="This customer has not placed any orders yet."
        keyExtractor={(o) => o.id}
        onRowClick={(o) => router.push(`${ordersBasePath}/${o.id}`)}
      />

      <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
    </div>
  );
}

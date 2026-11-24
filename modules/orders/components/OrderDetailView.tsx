/**
 * ============================================================
 * OrderDetailView — shared Order detail for Admin and Super Admin
 * ============================================================
 *
 * Extracted from super-admin/orders/[id]/page.tsx so both roles render
 * the same view. Data comes from React Query rather than useState +
 * useEffect, so a status change refreshes the list caches too.
 *
 * Order status and payment status are rendered as two separate badges.
 * The previous page merged them into one, which made a COD order look
 * paid once it reached DELIVERED.
 */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/shared/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { getApiErrorMessage } from '@/lib/utils/error';
import { useOrder, useUpdateOrderStatus, useCancelOrder } from '../hooks';
import { OrderStatusBadge, PaymentStatusBadge } from './OrderStatusBadges';
import { orderStatusLabel } from '../types';
import type { Order, OrderStatus } from '@/types/order.types';

/**
 * Mirrors ORDER_STATUS_TRANSITIONS in the backend enum. A status the
 * server would reject is never offered; the server still validates.
 */
const TRANSITIONS: Partial<Record<OrderStatus, OrderStatus[]>> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['OUT_FOR_DELIVERY', 'CANCELLED'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

function formatDhaka(iso?: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-GB', {
    timeZone: 'Asia/Dhaka',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function money(value: number | string | undefined): string {
  return `৳ ${Number(value ?? 0).toLocaleString('en-BD', { maximumFractionDigits: 2 })}`;
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-gray-700">{title}</h2>
      {children}
    </section>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="text-right font-medium text-gray-900">{value}</span>
    </div>
  );
}

interface OrderDetailViewProps {
  orderId: number;
  /** Where the back link goes — differs per role. */
  listPath: string;
}

export function OrderDetailView({ orderId, listPath }: OrderDetailViewProps) {
  const router = useRouter();
  const { data: order, isPending, isError, error } = useOrder(orderId);

  const updateStatus = useUpdateOrderStatus();
  const cancelOrder = useCancelOrder();

  const [pendingStatus, setPendingStatus] = useState<OrderStatus | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  if (isPending) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-gray-200 bg-white p-12">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-blue-600" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-12 text-center">
        <p className="text-red-600">{getApiErrorMessage(error)}</p>
        <button
          type="button"
          onClick={() => router.push(listPath)}
          className="mt-4 text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          Back to orders
        </button>
      </div>
    );
  }

  const next = TRANSITIONS[order.status] ?? [];
  const canCancel = next.includes('CANCELLED');
  const busy = updateStatus.isPending || cancelOrder.isPending;

  return (
    <div className="space-y-4">
      <PageHeader
        title={`Order ${order.order_number}`}
        description={`Placed ${formatDhaka(order.created_at)}`}
        breadcrumbs={[{ label: 'Orders', href: listPath }, { label: order.order_number }]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {next
              .filter((s) => s !== 'CANCELLED')
              .map((status) => (
                <button
                  key={status}
                  type="button"
                  disabled={busy}
                  onClick={() => setPendingStatus(status)}
                  className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  Mark {orderStatusLabel(status)}
                </button>
              ))}

            {canCancel && (
              <button
                type="button"
                disabled={busy}
                onClick={() => setCancelOpen(true)}
                className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                Cancel order
              </button>
            )}
          </div>
        }
      />

      {/* Two independent lifecycles, side by side, never merged. */}
      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div>
          <p className="mb-1 text-xs uppercase tracking-wide text-gray-500">Order status</p>
          <OrderStatusBadge status={order.status} />
        </div>
        <div>
          <p className="mb-1 text-xs uppercase tracking-wide text-gray-500">Payment status</p>
          <PaymentStatusBadge payment={order.payment} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card title="Items">
            {order.items?.length ? (
              <ul className="divide-y divide-gray-100">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-4 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900">
                        {item.product_name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.quantity} × {money(item.unit_price)}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-gray-900">
                      {money(item.total_price)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">No items recorded.</p>
            )}
          </Card>

          <Card title="Pricing">
            <Row label="Subtotal" value={money(order.total_amount)} />
            <Row label="Discount" value={`− ${money(order.discount_amount)}`} />
            <Row label="Delivery charge" value={money(order.delivery_charge)} />
            {order.coupon_code && <Row label="Coupon" value={order.coupon_code} />}
            <div className="mt-2 border-t border-gray-100 pt-2">
              <Row label="Total" value={money(order.final_amount)} />
            </div>
          </Card>

          {order.status_history?.length ? (
            <Card title="Timeline">
              <ul className="space-y-2.5">
                {order.status_history.map((h) => (
                  <li key={h.id} className="flex items-start justify-between gap-4">
                    <div>
                      <OrderStatusBadge status={h.to_status} />
                      {h.note && <p className="mt-1 text-xs text-gray-500">{h.note}</p>}
                    </div>
                    <span className="whitespace-nowrap text-xs text-gray-400">
                      {formatDhaka(h.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>

        <div className="space-y-4">
          <Card title="Customer">
            <Row label="Name" value={order.user?.full_name || 'Customer'} />
            <Row label="Phone" value={order.shipping_phone || order.user?.phone || '—'} />
            <Row label="Email" value={order.shipping_email || order.user?.email || '—'} />
          </Card>

          <Card title="Shipping">
            <p className="text-sm text-gray-700">{order.shipping_address}</p>
          </Card>

          <Card title="Payment">
            <Row label="Method" value={order.payment_method} />
            <Row label="Status" value={<PaymentStatusBadge payment={order.payment} />} />
            {order.payment ? (
              <>
                <Row label="Transaction" value={order.payment.transaction_id || '—'} />
                <Row label="Paid at" value={formatDhaka(order.payment.paid_at)} />
              </>
            ) : (
              <p className="pt-1 text-xs text-gray-500">
                No payment record. Cash-on-delivery orders never create one.
              </p>
            )}
          </Card>

          {order.cancelled_reason && (
            <Card title="Cancellation reason">
              <p className="text-sm text-gray-700">{order.cancelled_reason}</p>
            </Card>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={pendingStatus !== null}
        title="Update order status"
        message={`Change ${order.order_number} to ${
          pendingStatus ? orderStatusLabel(pendingStatus) : ''
        }?`}
        confirmText="Update"
        variant="info"
        loading={updateStatus.isPending}
        onConfirm={() => {
          if (!pendingStatus) return;
          updateStatus.mutate(
            { id: order.id, status: pendingStatus },
            { onSettled: () => setPendingStatus(null) },
          );
        }}
        onCancel={() => setPendingStatus(null)}
      />

      {/*
        A bespoke modal rather than ConfirmDialog, because the reason
        field needs to live inside it and ConfirmDialog takes no
        children. Same arrangement as the page this was extracted from.
      */}
      {cancelOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setCancelOpen(false)}
          />
          <div className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="mb-1 text-lg font-semibold text-gray-900">Cancel order</h3>
            <p className="mb-3 text-sm text-gray-500">
              {order.order_number} will be cancelled and its reserved stock released.
              This cannot be undone.
            </p>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Reason (optional)"
              className="mb-4 h-20 w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancelOpen(false)}
                className="rounded-lg bg-gray-100 px-4 py-2 text-sm hover:bg-gray-200"
              >
                Keep order
              </button>
              <button
                type="button"
                disabled={cancelOrder.isPending}
                onClick={() =>
                  cancelOrder.mutate(
                    { id: order.id, reason: cancelReason.trim() || undefined },
                    {
                      onSettled: () => {
                        setCancelOpen(false);
                        setCancelReason('');
                      },
                    },
                  )
                }
                className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-50"
              >
                {cancelOrder.isPending ? 'Cancelling…' : 'Confirm cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export type { Order };

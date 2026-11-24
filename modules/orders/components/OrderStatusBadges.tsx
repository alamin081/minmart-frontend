/**
 * ============================================================
 * Order and Payment status badges
 * ============================================================
 *
 * Order status and payment status are independent lifecycles and are
 * rendered as two separate badges. They are never merged into one
 * label: an order can be DELIVERED with no payment recorded (COD), or
 * PENDING with a SUCCESS payment (paid online, not yet processed).
 */

import { StatusBadge } from '@/components/shared/StatusBadge';
import { orderStatusLabel } from '../types';
import type { OrderStatus, OrderPayment } from '@/types/order.types';

/**
 * The order's own lifecycle.
 *
 * DELIVERED is shown as "Completed" — a label only. The database status
 * stays DELIVERED; there is no COMPLETED status in the backend enum.
 */
export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <StatusBadge status={status} label={orderStatusLabel(status)} />;
}

/**
 * The payment's lifecycle, which may not exist.
 *
 * `null` means no payments row — every COD order, and any online order
 * where checkout was never started. That is rendered as "No payment",
 * distinctly from PENDING, which means a gateway session was opened and
 * has not completed. A missing payment must never read as paid.
 */
export function PaymentStatusBadge({ payment }: { payment?: OrderPayment | null }) {
  if (!payment) {
    return <StatusBadge status="NONE" label="No payment" variant="default" />;
  }

  return <StatusBadge status={payment.status} />;
}

/**
 * Both badges side by side, for table cells and detail headers.
 */
export function OrderStatusBadges({
  status,
  payment,
}: {
  status: OrderStatus;
  payment?: OrderPayment | null;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <OrderStatusBadge status={status} />
      <PaymentStatusBadge payment={payment} />
    </div>
  );
}

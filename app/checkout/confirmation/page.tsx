'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, FileText, MapPin, Phone, ShoppingBag } from 'lucide-react';
import { StorefrontShell } from '@/components/layouts/StorefrontShell';
import { AuthGuard } from '@/lib/auth/auth-guard';
import { orderApi } from '@/lib/api/order.api';
import { ROUTES } from '@/config/routes';
import { getApiErrorMessage } from '@/lib/utils/error';

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const rawOrderId = searchParams.get('orderId');
  const orderId = rawOrderId ? Number(rawOrderId) : NaN;
  const hasValidId = Number.isInteger(orderId) && orderId > 0;

  const { data: order, isPending, isError, error } = useQuery({
    queryKey: ['orders', 'detail', orderId],
    queryFn: () => orderApi.getById(orderId),
    enabled: hasValidId,
  });

  if (!hasValidId) {
    return (
      <div className="bg-white rounded-xl border p-10 text-center space-y-4">
        <p className="text-gray-600">No order reference found.</p>
        <Link
          href={ROUTES.PROFILE_ORDERS}
          className="inline-block px-5 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-semibold"
        >
          View My Orders
        </Link>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="bg-white rounded-xl border p-12 text-center">
        <p className="text-sm text-gray-500">Loading your order confirmation...</p>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-10 text-center space-y-3">
        <p className="text-sm text-red-600">{getApiErrorMessage(error)}</p>
        <Link
          href={ROUTES.PROFILE_ORDERS}
          className="inline-block px-5 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold"
        >
          Go to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-emerald-200 p-8 text-center space-y-2 shadow-sm">
        <CheckCircle2 size={48} className="mx-auto text-emerald-600" />
        <h1 className="text-2xl font-bold text-gray-900">Order Confirmed!</h1>
        <p className="text-sm text-gray-600">
          Thank you for shopping with MinMart. Your order{' '}
          <span className="font-semibold text-gray-900">{order.order_number}</span> has been placed.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border p-6 space-y-3 shadow-sm">
          <h2 className="text-sm font-bold text-gray-800 flex items-center gap-2 border-b pb-2">
            <MapPin size={16} className="text-emerald-600" />
            Delivery Address
          </h2>
          <p className="text-sm text-gray-800" data-testid="confirmation-shipping-address">
            {order.shipping_address}
          </p>
          <p className="text-xs text-gray-600 flex items-center gap-1.5" data-testid="confirmation-shipping-phone">
            <Phone size={13} className="text-gray-400" />
            {order.shipping_phone}
          </p>
          {order.shipping_email && (
            <p className="text-xs text-gray-500">Email: {order.shipping_email}</p>
          )}
          {order.notes && <p className="text-xs text-gray-500">Notes: {order.notes}</p>}
        </div>

        <div className="bg-white rounded-xl border p-6 space-y-2.5 shadow-sm text-sm">
          <h2 className="text-sm font-bold text-gray-800 border-b pb-2">Order Summary</h2>
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span>
            <span>৳{Number(order.total_amount).toLocaleString()}</span>
          </div>
          {Number(order.discount_amount) > 0 && (
            <div className="flex justify-between text-red-600">
              <span>Discount</span>
              <span>-৳{Number(order.discount_amount).toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-gray-600">
            <span>Delivery Charge</span>
            <span>৳{Number(order.delivery_charge).toLocaleString()}</span>
          </div>
          <div className="flex justify-between font-bold text-base text-gray-900 border-t pt-2">
            <span>Total Payable</span>
            <span>৳{Number(order.final_amount).toLocaleString()}</span>
          </div>
          <p className="text-xs text-gray-500 pt-1">Payment Method: {order.payment_method}</p>
        </div>
      </div>

      {order.items && order.items.length > 0 && (
        <div className="bg-white rounded-xl border p-6 space-y-3 shadow-sm">
          <h2 className="text-sm font-bold text-gray-800 border-b pb-2">Items Ordered</h2>
          <ul className="divide-y divide-gray-100">
            {order.items.map((item) => (
              <li key={item.id} className="py-2.5 flex justify-between text-sm">
                <span className="text-gray-800">
                  {item.product_name} × {item.quantity}
                </span>
                <span className="font-semibold text-gray-900">
                  ৳{Number(item.total_price).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-3 justify-center">
        <Link
          href={ROUTES.PROFILE_ORDER_DETAIL(order.id)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold"
        >
          <FileText size={16} />
          View Order Details &amp; Invoice
        </Link>
        <Link
          href={ROUTES.HOME}
          className="inline-flex items-center gap-2 px-5 py-2.5 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg text-sm font-semibold"
        >
          <ShoppingBag size={16} />
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <StorefrontShell showCategoryBar={false}>
      <AuthGuard>
        <div className="max-w-4xl mx-auto p-6">
          <Suspense
            fallback={
              <div className="bg-white rounded-xl border p-12 text-center text-sm text-gray-500">
                Loading order confirmation...
              </div>
            }
          >
            <ConfirmationContent />
          </Suspense>
        </div>
      </AuthGuard>
    </StorefrontShell>
  );
}

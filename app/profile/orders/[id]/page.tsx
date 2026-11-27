'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileText, MapPin, Phone, Printer } from 'lucide-react';
import { orderApi } from '@/lib/api/order.api';
import { ROUTES } from '@/config/routes';
import { getApiErrorMessage } from '@/lib/utils/error';

export default function CustomerOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const orderId = Number(params?.id);
  const validId = Number.isInteger(orderId) && orderId > 0;

  const { data: order, isPending, isError, error } = useQuery({
    queryKey: ['orders', 'detail', orderId],
    queryFn: () => orderApi.getById(orderId),
    enabled: validId,
  });

  const { data: invoice } = useQuery({
    queryKey: ['orders', 'invoice', orderId],
    queryFn: () => orderApi.getInvoice(orderId),
    enabled: validId && Boolean(order),
  });

  if (!validId) {
    return (
      <div className="bg-white rounded-xl border p-6">
        <p className="text-sm text-red-600">Invalid order ID.</p>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="bg-white rounded-xl border p-8 text-center text-sm text-gray-500">
        Loading order details...
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-8 space-y-3">
        <p className="text-sm text-red-600">{getApiErrorMessage(error)}</p>
        <Link href={ROUTES.PROFILE_ORDERS} className="text-sm font-medium text-emerald-600">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const shippingAddress = invoice?.shipping.address ?? order.shipping_address;
  const shippingPhone = invoice?.shipping.phone ?? order.shipping_phone;
  const shippingEmail = invoice?.shipping.email ?? order.shipping_email;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
          <div>
            <Link
              href={ROUTES.PROFILE_ORDERS}
              className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-gray-800 mb-1"
            >
              <ArrowLeft size={13} />
              Back to My Orders
            </Link>
            <h2 className="text-xl font-bold text-gray-900">Order {order.order_number}</h2>
            {invoice && (
              <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                <FileText size={12} />
                Invoice: <span className="font-mono font-semibold">{invoice.invoice_number}</span>
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {order.status}
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <Printer size={14} />
              Print Invoice
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg bg-gray-50 p-4 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-gray-500 flex items-center gap-1.5">
              <MapPin size={13} className="text-emerald-600" />
              Delivery Address
            </h3>
            <p className="text-sm text-gray-900 font-medium" data-testid="order-detail-address">
              {shippingAddress}
            </p>
            <p className="text-xs text-gray-600 flex items-center gap-1.5" data-testid="order-detail-phone">
              <Phone size={12} className="text-gray-400" />
              {shippingPhone}
            </p>
            {shippingEmail && <p className="text-xs text-gray-500">Email: {shippingEmail}</p>}
          </div>

          <div className="rounded-lg bg-gray-50 p-4 space-y-1.5 text-sm">
            <h3 className="text-xs font-bold uppercase tracking-wide text-gray-500">
              Payment &amp; Pricing
            </h3>
            <div className="flex justify-between text-xs text-gray-600">
              <span>Subtotal</span>
              <span>৳{Number(invoice?.pricing.subtotal ?? order.total_amount).toLocaleString()}</span>
            </div>
            {Number(invoice?.pricing.discount ?? order.discount_amount) > 0 && (
              <div className="flex justify-between text-xs text-red-600">
                <span>Discount</span>
                <span>
                  -৳{Number(invoice?.pricing.discount ?? order.discount_amount).toLocaleString()}
                </span>
              </div>
            )}
            <div className="flex justify-between text-xs text-gray-600">
              <span>Delivery Charge</span>
              <span>
                ৳{Number(invoice?.pricing.delivery_charge ?? order.delivery_charge).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between font-bold text-gray-900 border-t border-gray-200 pt-1.5">
              <span>Total</span>
              <span>৳{Number(invoice?.pricing.total ?? order.final_amount).toLocaleString()}</span>
            </div>
            <p className="text-xs text-gray-500">Method: {order.payment_method}</p>
          </div>
        </div>

        <div className="pt-2">
          <h3 className="text-sm font-bold text-gray-800 mb-2">Items</h3>
          <ul className="divide-y divide-gray-100 border rounded-lg">
            {(invoice?.items ?? order.items ?? []).map((item, idx) => (
              <li key={idx} className="px-4 py-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-gray-900">{item.product_name}</p>
                  <p className="text-xs text-gray-500">
                    {item.quantity} × ৳{Number(item.unit_price).toLocaleString()}
                  </p>
                </div>
                <span className="font-semibold text-gray-900">
                  ৳{Number(item.total_price).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

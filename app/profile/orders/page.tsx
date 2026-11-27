'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Package } from 'lucide-react';
import { orderApi } from '@/lib/api/order.api';
import { ROUTES } from '@/config/routes';
import { getApiErrorMessage } from '@/lib/utils/error';

export default function OrdersPage() {
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['orders', 'my'],
    queryFn: () => orderApi.getMyOrders({ page: 1, limit: 20 }),
  });

  const orders = data?.data ?? [];

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 space-y-5">
      <div className="border-b pb-3">
        <h2 className="text-xl font-semibold text-gray-800">My Orders</h2>
        <p className="text-sm text-gray-500 mt-0.5">Track your orders and view invoices.</p>
      </div>

      {isPending ? (
        <p className="text-sm text-gray-500">Loading your orders...</p>
      ) : isError ? (
        <p className="text-sm text-red-600">{getApiErrorMessage(error)}</p>
      ) : orders.length === 0 ? (
        <div className="text-center py-10 space-y-3">
          <Package size={36} className="mx-auto text-gray-300" />
          <p className="text-sm text-gray-600">You have not placed any orders yet.</p>
          <Link
            href={ROUTES.HOME}
            className="inline-block px-5 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-lg"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={ROUTES.PROFILE_ORDER_DETAIL(order.id)}
              className="block p-4 rounded-xl border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/20 transition-all"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-gray-900">{order.order_number}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(order.created_at).toLocaleString('en-GB', {
                      timeZone: 'Asia/Dhaka',
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                    {order.status}
                  </span>
                  <span className="text-sm font-bold text-gray-900">
                    ৳{Number(order.final_amount).toLocaleString()}
                  </span>
                </div>
              </div>
              <p className="mt-2 text-xs text-gray-600 flex items-center gap-1.5 truncate">
                <MapPin size={12} className="text-gray-400 shrink-0" />
                <span className="truncate">{order.shipping_address}</span>
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

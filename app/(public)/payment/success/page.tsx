'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ROUTES } from '@/config/routes';

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order_id');

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-4">✅</div>
        <h1 className="text-3xl font-bold text-green-600 mb-2">Payment Successful!</h1>
        <p className="text-gray-500 mb-2">Your order has been placed successfully.</p>
        {orderId && <p className="text-gray-400 text-sm mb-6">Order ID: {orderId}</p>}
        <div className="flex gap-4 justify-center">
          <Link href={ROUTES.PROFILE_ORDERS}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
            View Orders
          </Link>
          <Link href={ROUTES.HOME}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

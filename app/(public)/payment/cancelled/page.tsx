'use client';

import Link from 'next/link';
import { ROUTES } from '@/config/routes';

export default function PaymentCancelledPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-4">🚫</div>
        <h1 className="text-3xl font-bold text-gray-700 mb-2">Payment Cancelled</h1>
        <p className="text-gray-500 mb-6">You cancelled the payment. Your cart items are still saved.</p>
        <div className="flex gap-4 justify-center">
          <Link href={ROUTES.CART}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
            Back to Cart
          </Link>
          <Link href={ROUTES.HOME}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium">
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Products Error Boundary — Catches errors in product pages
 * instead of falling through to the global error boundary
 */
'use client';

import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react';

export default function ProductsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  return (
    <div className="max-w-lg mx-auto py-20 text-center">
      <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-red-50 flex items-center justify-center">
        <AlertCircle className="text-red-400" size={28} />
      </div>
      <h2 className="text-xl font-bold text-gray-800 mb-2">
        Something went wrong
      </h2>
      <p className="text-sm text-gray-500 mb-6">
        {error?.message || 'We encountered an error loading this page.'}
      </p>
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={() => router.push('/dashboard/admin/products')}
          className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Products
        </button>
        <button
          onClick={reset}
          className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    </div>
  );
}

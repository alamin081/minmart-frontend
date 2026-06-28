'use client';

import { StorefrontShell } from '@/components/layouts/StorefrontShell';
import { useCartStore } from '@/stores/cart.store';
import { AuthGuard } from '@/lib/auth/auth-guard';

export default function CheckoutPage() {
  const { items, getTotal } = useCartStore();

  return (
    <StorefrontShell showCategoryBar={false}>
      <AuthGuard>
        <div className="p-6 max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">Checkout</h1>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h2 className="text-lg font-semibold mb-4">Delivery Address</h2>
                <p className="text-gray-500">Address form will be connected to user addresses API.</p>
              </div>
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h2 className="text-lg font-semibold mb-4">Payment Method</h2>
                <p className="text-gray-500">SSLCommerz payment integration ready.</p>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border p-6 h-fit">
              <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
              <div className="space-y-2 mb-4">
                {items.map((item) => (
                  <div key={`${item.productId}-${item.variantId || 'default'}`} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {item.name} {item.variantName && `(${item.variantName})`} × {item.quantity}
                    </span>
                    <span className="font-medium">৳{item.discount_price * item.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-4 flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>৳{getTotal()}</span>
              </div>
              <button className="w-full mt-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold transition-colors">
                Place Order
              </button>
            </div>
          </div>
        </div>
      </AuthGuard>
    </StorefrontShell>
  );
}

'use client';

import Link from 'next/link';
import { StorefrontShell } from '@/components/layouts/StorefrontShell';
import { useCartStore } from '@/stores/cart.store';
import { ROUTES } from '@/config/routes';

export default function CartPage() {
  const { items, removeItem, updateQuantity, getTotal, clearCart } = useCartStore();

  return (
    <StorefrontShell showCategoryBar={false}>
      <div className="p-6 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Shopping Cart</h1>

        {items.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <span className="text-6xl mb-4 block">🛒</span>
            <h2 className="text-xl font-semibold text-gray-700 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-6">Add some products to get started!</p>
            <Link href={ROUTES.HOME}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.productId} className="bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">{item.name}</h3>
                  <p className="text-green-600 font-medium">৳{item.discount_price}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => updateQuantity(item.productId, Math.max(1, item.quantity - 1))}
                    className="w-8 h-8 border rounded flex items-center justify-center hover:bg-gray-100">-</button>
                  <span className="w-8 text-center font-medium">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    className="w-8 h-8 border rounded flex items-center justify-center hover:bg-gray-100">+</button>
                </div>
                <p className="font-semibold text-gray-700 w-24 text-right">৳{item.discount_price * item.quantity}</p>
                <button onClick={() => removeItem(item.productId)} className="text-red-500 hover:text-red-700">✕</button>
              </div>
            ))}

            <div className="bg-white rounded-xl shadow-sm border p-6 flex items-center justify-between">
              <div>
                <p className="text-gray-500">Total</p>
                <p className="text-2xl font-bold text-gray-800">৳{getTotal()}</p>
              </div>
              <div className="flex gap-3">
                <button onClick={clearCart}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors">
                  Clear Cart
                </button>
                <Link href={ROUTES.CHECKOUT}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                  Checkout
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}

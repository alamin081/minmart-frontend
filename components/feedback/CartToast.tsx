'use client';

import React from 'react';
import Link from 'next/link';
import { X, Check } from 'lucide-react';
import { useCartStore } from '@/stores/cart.store';
import { ROUTES } from '@/config/routes';
import toast from 'react-hot-toast';

interface CartToastProps {
  t: {
    id: string;
    visible: boolean;
  };
}

export function CartToast({ t }: CartToastProps) {
  const items = useCartStore((s) => s.items);

  return (
    <div
      style={{
        opacity: t.visible ? 1 : 0,
        transform: t.visible ? 'scale(1)' : 'scale(0.95)',
        transition: 'all 0.2s ease-in-out',
      }}
      className="bg-white border border-gray-100 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.12)] w-[360px] max-w-full p-4 flex flex-col pointer-events-auto"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
          <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0">
            <Check size={12} className="text-emerald-600 stroke-[3]" />
          </div>
          <span>Added to Cart</span>
        </div>
        <button
          onClick={() => toast.dismiss(t.id)}
          className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-50 transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Cart Items List */}
      <div className="overflow-y-auto max-h-[220px] divide-y divide-gray-100 flex-1 pr-1 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
        {items.length === 0 ? (
          <div className="py-8 text-center text-xs text-gray-400">Your cart is empty</div>
        ) : (
          items.map((item) => {
            const hasDiscount = item.price > item.discount_price;
            return (
              <div
                key={`${item.productId}-${item.variantId || 'default'}`}
                className="flex items-center gap-3 py-3 first:pt-2 last:pb-2"
              >
                {/* Product Image */}
                <div className="w-12 h-12 bg-white border border-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 p-1">
                  <img
                    src={item.image || '/placeholder.png'}
                    alt={item.name}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/placeholder.png';
                    }}
                  />
                </div>

                {/* Product Info */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-semibold text-gray-800 line-clamp-2 leading-tight" title={item.name}>
                    {item.name}
                  </h4>
                  <p className="text-[10px] text-gray-400 mt-1 font-medium">
                    {item.variantName || '1 pack'} x {item.quantity}
                  </p>
                </div>

                {/* Price Info */}
                <div className="flex flex-col items-end flex-shrink-0 pl-2">
                  <span className="bg-emerald-600 text-white text-[11px] font-bold px-1.5 py-0.5 rounded leading-none">
                    ৳{item.discount_price.toLocaleString()}
                  </span>
                  {hasDiscount && (
                    <span className="line-through text-gray-400 text-[10px] mt-1 font-medium">
                      ৳{item.price.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="pt-3 mt-1 border-t border-gray-100">
        <Link
          href={ROUTES.CART}
          onClick={() => toast.dismiss(t.id)}
          className="block w-full py-2 text-center text-rose-500 border border-rose-500 rounded-lg text-xs font-bold hover:bg-rose-50 transition-colors"
        >
          Go to Cart &gt;
        </Link>
      </div>
    </div>
  );
}

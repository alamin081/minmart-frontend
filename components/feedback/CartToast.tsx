'use client';

import React from 'react';
import Link from 'next/link';
import { Check, ShoppingCart } from 'lucide-react';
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
  const itemCount = useCartStore((s) => s.items.length);
  const getTotal = useCartStore((s) => s.getTotal);

  return (
    <div
      style={{
        opacity: t.visible ? 1 : 0,
        transform: t.visible ? 'translateY(0)' : 'translateY(-8px)',
        transition: 'all 0.25s ease-out',
      }}
      className="bg-gray-900 text-white rounded-xl shadow-lg max-w-[320px] w-full px-3.5 py-2.5 flex items-center gap-3 pointer-events-auto"
    >
      {/* Success icon */}
      <div className="w-7 h-7 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
        <Check size={14} className="stroke-[3]" />
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold leading-tight">Added to cart</p>
        <p className="text-[11px] text-gray-400 mt-0.5">
          {itemCount} item{itemCount > 1 ? 's' : ''} · ৳{getTotal().toLocaleString()}
        </p>
      </div>

      {/* View Cart button */}
      <Link
        href={ROUTES.CART}
        onClick={() => toast.dismiss(t.id)}
        className="flex items-center gap-1 px-2.5 py-1.5 bg-white/15 hover:bg-white/25 rounded-lg text-xs font-bold transition-colors flex-shrink-0"
      >
        <ShoppingCart size={12} />
        View
      </Link>
    </div>
  );
}

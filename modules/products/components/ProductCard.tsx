/**
 * ============================================================
 * ProductCard — Compact Zepto-style product card
 * Responsive, compact design with proper colors
 * ============================================================
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { getProductImageSrc } from '@/modules/catalog/hooks';
import { useCartStore } from '@/stores/cart.store';
import type { Product } from '@/types/product.types';
import toast from 'react-hot-toast';

export const ProductCard = ({ product }: { product: Product }) => {
  const firstImage = product.images?.[0];
  const imageUrl = getProductImageSrc(firstImage) || '/placeholder.png';

  const activeVariant = product.defaultVariant || product.variants?.find((v) => v.is_default) || product.variants?.[0];

  const price = activeVariant ? Number(activeVariant.compare_at_price || activeVariant.price || 0) : 0;
  const effectivePrice = activeVariant ? Number(activeVariant.price || 0) : 0;
  const discountPercent = activeVariant && activeVariant.compare_at_price && activeVariant.compare_at_price > activeVariant.price
    ? Math.round(((activeVariant.compare_at_price - activeVariant.price) / activeVariant.compare_at_price) * 100)
    : 0;

  const addItem = useCartStore((s) => s.addItem);

  // Variant info
  const variantLabel = activeVariant?.quantity && activeVariant?.unit
    ? `${activeVariant.quantity} ${activeVariant.unit}`
    : product.weight
      ? Number(product.weight) < 1 ? `${Number(product.weight) * 1000}g` : `${product.weight} kg`
      : '1 pack';

  // Stock
  const totalStock = product.inventory?.reduce((sum, inv) => sum + (inv.stock || 0), 0) ?? null;
  const isOutOfStock = totalStock !== null && totalStock <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addItem({
      productId: product.id,
      quantity: 1,
      name: product.name,
      price: price,
      discount_price: effectivePrice,
      image: imageUrl,
    });
    toast.success(`${product.name} added!`, {
      icon: '🛒',
      style: { fontSize: '11px', fontWeight: '600', borderRadius: '10px', padding: '6px 12px' },
      duration: 1500,
    });
  };

  return (
    <Link href={ROUTES.PRODUCT_DETAIL(product.id)} className="block w-full">
      <div className="group bg-white rounded-lg border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all duration-200 flex flex-col h-full w-full overflow-hidden">

        {/* Image */}
        <div className="w-full aspect-square bg-gray-50 overflow-hidden relative">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          {discountPercent > 0 && (
            <div className="absolute top-1 left-1 bg-red-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded">
              {discountPercent}% OFF
            </div>
          )}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
              <span className="bg-gray-800 text-white text-[8px] font-bold px-2 py-0.5 rounded-full uppercase">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        {/* Content — compact */}
        <div className="flex flex-col flex-1 p-2">
          {/* Category */}
          {product.category && (
            <span className="text-[8px] font-bold text-orange-500 uppercase tracking-wider mb-0.5 truncate leading-none">
              {product.category.name}
            </span>
          )}

          {/* Name */}
          <h3 className="text-[11px] font-semibold text-gray-800 line-clamp-2 leading-tight min-h-[28px] group-hover:text-orange-600 transition-colors">
            {product.name}
          </h3>

          {/* Variant */}
          <span className="text-[9px] text-gray-400 font-medium mt-0.5 mb-1.5 leading-none">
            {variantLabel}
          </span>

          {/* Price + ADD */}
          <div className="flex items-end justify-between mt-auto pt-1.5 border-t border-gray-50">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-gray-900 leading-none">
                ৳{effectivePrice.toLocaleString()}
              </span>
              {discountPercent > 0 && (
                <span className="text-[9px] text-gray-400 line-through leading-none mt-0.5">
                  ৳{price.toLocaleString()}
                </span>
              )}
            </div>
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`flex items-center gap-0.5 px-2 py-1 text-[9px] font-bold rounded transition-all active:scale-95 ${
                isOutOfStock
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'text-white bg-orange-500 hover:bg-orange-600 shadow-sm'
              }`}
            >
              <Plus size={10} strokeWidth={3} />
              ADD
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

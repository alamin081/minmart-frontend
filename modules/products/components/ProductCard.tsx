/**
 * ============================================================
 * ProductCard — Compact Zepto-style product card
 * Responsive, compact design with proper colors
 * ============================================================
 */

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Minus, ChevronDown } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { getProductImageSrc } from '@/modules/catalog/hooks';
import { useCartStore } from '@/stores/cart.store';
import type { Product } from '@/types/product.types';
import toast from 'react-hot-toast';
import { CartToast } from '@/components/feedback/CartToast';

export const ProductCard = ({ product }: { product: Product }) => {
  const firstImage = product.images?.[0];
  const imageUrl = getProductImageSrc(firstImage) || '/placeholder.png';

  const defaultVar = product.defaultVariant || product.variants?.find((v) => v.is_default) || product.variants?.[0];
  const [selectedVariant, setSelectedVariant] = useState(defaultVar);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    setSelectedVariant(defaultVar);
  }, [product, defaultVar]);

  const activeVariant = selectedVariant || defaultVar;

  const price = activeVariant ? Number(activeVariant.compare_at_price || activeVariant.price || 0) : 0;
  const effectivePrice = activeVariant ? Number(activeVariant.price || 0) : 0;
  const discountPercent = activeVariant && activeVariant.compare_at_price && activeVariant.compare_at_price > activeVariant.price
    ? Math.round(((activeVariant.compare_at_price - activeVariant.price) / activeVariant.compare_at_price) * 100)
    : 0;

  const cartItems = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  // Variant info
  const variantLabel = activeVariant?.quantity && activeVariant?.unit
    ? `${activeVariant.quantity} ${activeVariant.unit}`
    : product.weight
      ? Number(product.weight) < 1 ? `${Number(product.weight) * 1000}g` : `${product.weight} kg`
      : '1 pack';

  const cartItem = cartItems.find((i) => i.productId === product.id && i.variantId === activeVariant?.id);
  const quantity = cartItem ? cartItem.quantity : 0;

  // Stock (filtered by active variant)
  const variantInventory = product.inventory?.filter(
    (inv) => !inv.variant_id || inv.variant_id === activeVariant?.id
  );
  const totalStock = variantInventory && variantInventory.length > 0
    ? variantInventory.reduce((sum, inv) => sum + (inv.stock || 0), 0)
    : product.inventory?.reduce((sum, inv) => sum + (inv.stock || 0), 0) ?? null;

  const isOutOfStock = totalStock !== null && totalStock <= 0;

  const handleIncrease = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    if (totalStock !== null && quantity >= totalStock) {
      toast.error('Not enough stock available', {
        style: { fontSize: '11px', fontWeight: '600', borderRadius: '10px', padding: '6px 12px' },
      });
      return;
    }
    updateQuantity(product.id, quantity + 1, activeVariant?.id);
  };

  const handleDecrease = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (quantity <= 1) {
      removeItem(product.id, activeVariant?.id);
      toast.success(`${product.name} (${variantLabel}) removed!`, {
        icon: '🗑️',
        style: { fontSize: '11px', fontWeight: '600', borderRadius: '10px', padding: '6px 12px' },
        duration: 1500,
      });
    } else {
      updateQuantity(product.id, quantity - 1, activeVariant?.id);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addItem({
      productId: product.id,
      variantId: activeVariant?.id,
      variantName: variantLabel,
      quantity: 1,
      name: product.name,
      price: price,
      discount_price: effectivePrice,
      image: imageUrl,
    });
    toast.custom((t) => <CartToast t={t} />, {
      id: 'cart-toast',
      duration: 3000,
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

          {/* Variant Selector */}
          {product.variants && product.variants.length > 1 ? (
            <div className="relative mt-0.5 mb-1.5" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  setIsDropdownOpen(!isDropdownOpen);
                }}
                className="flex items-center gap-1 px-2 py-0.5 bg-gray-50 border border-gray-200 rounded text-[9px] font-semibold text-gray-600 hover:bg-gray-100 hover:text-gray-800 transition-all cursor-pointer w-fit leading-none h-5"
              >
                <span>{variantLabel}</span>
                <ChevronDown size={8} strokeWidth={3} className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isDropdownOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-20 cursor-default"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsDropdownOpen(false);
                    }}
                  />
                  <div className="absolute left-0 bottom-full mb-1 bg-white border border-gray-150 rounded-md shadow-lg py-1 z-30 min-w-[80px] max-h-[160px] overflow-y-auto animate-in fade-in slide-in-from-bottom-1 duration-100">
                    {product.variants.map((v) => {
                      const label = v.quantity && v.unit
                        ? `${v.quantity} ${v.unit}`
                        : '1 pack';
                      const isSelected = v.id === activeVariant?.id;
                      return (
                        <button
                          key={v.id}
                          onClick={(e) => {
                            e.preventDefault();
                            setSelectedVariant(v);
                            setIsDropdownOpen(false);
                          }}
                          className={`w-full text-left px-2.5 py-1 text-[10px] hover:bg-gray-50 transition-colors font-medium ${
                            isSelected ? 'text-[#ff3f6c] bg-pink-50/50 font-bold' : 'text-gray-600'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          ) : (
            <span className="text-[9px] text-gray-400 font-medium mt-0.5 mb-1.5 leading-none h-5 flex items-center">
              {variantLabel}
            </span>
          )}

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
            {quantity > 0 ? (
              <div
                className="flex items-center justify-between bg-[#ff3f6c] text-white rounded text-[10px] font-bold h-6 shadow-sm overflow-hidden min-w-[70px]"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                <button
                  onClick={handleDecrease}
                  className="px-2 h-full hover:bg-[#e0305a] active:scale-90 transition-all flex items-center justify-center border-r border-white/10"
                >
                  <Minus size={10} strokeWidth={3} />
                </button>
                <span className="px-1 min-w-[14px] text-center select-none font-extrabold text-[11px] tabular-nums">
                  {quantity}
                </span>
                <button
                  onClick={handleIncrease}
                  disabled={isOutOfStock}
                  className="px-2 h-full hover:bg-[#e0305a] active:scale-90 transition-all flex items-center justify-center border-l border-white/10"
                >
                  <Plus size={10} strokeWidth={3} />
                </button>
              </div>
            ) : (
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
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

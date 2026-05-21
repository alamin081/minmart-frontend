/**
 * ============================================================
 * ProductCard — World-class ultra-micro Zepto-style card
 * ============================================================
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { ROUTES } from '@/config/routes';
import { getProductImageSrc } from '@/modules/catalog/hooks';
import { useCartStore } from '@/stores/cart.store';
import type { Product } from '@/types/product.types';
import toast from 'react-hot-toast';

export const ProductCard = ({ product }: { product: Product }) => {
  const firstImage = product.images?.[0];
  const imageUrl = getProductImageSrc(firstImage) || '/placeholder.png';

  const price = Number(product.price || 0);
  const discountPrice = product.discount_price ? Number(product.discount_price) : null;
  const effectivePrice = discountPrice !== null && discountPrice < price ? discountPrice : price;
  const discountPercent = discountPrice !== null && discountPrice < price 
    ? Math.round(((price - discountPrice) / price) * 100) 
    : 0;

  const addItem = useCartStore((s) => s.addItem);

  // Format weight/size indicator nicely
  const weightStr = product.weight
    ? Number(product.weight) < 1
      ? `${Number(product.weight) * 1000}g`
      : `${product.weight}kg`
    : '1 pack';

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    addItem({
      productId: product.id,
      quantity: 1,
      name: product.name,
      price: price,
      discount_price: effectivePrice,
      image: imageUrl,
    });
    
    toast.success(`${product.name} added! 🛒`, {
      style: {
        fontSize: '10px',
        fontWeight: 'bold',
        borderRadius: '6px',
        background: '#fff',
        color: '#333',
        border: '1px solid #fbcfe8',
        padding: '6px 10px',
      },
    });
  };

  return (
    <Link href={ROUTES.PRODUCT_DETAIL(product.id)} className="block w-full">
      <div className="group bg-white rounded-lg border border-gray-100/50 hover:border-pink-200/60 hover:shadow-[0_4px_16px_rgb(244,63,94,0.03)] transition-all duration-300 flex flex-col h-full w-full max-w-[130px] mx-auto p-1.5 relative select-none">
        
        {/* Image Container */}
        <div className="w-full aspect-square bg-gray-50/40 rounded-md overflow-hidden relative mb-1 flex items-center justify-center border border-gray-50/20">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
          />
          
          {discountPercent > 0 && (
            <div className="absolute top-0.5 left-0.5 bg-pink-500 text-white text-[6px] font-black px-1 py-0.5 rounded shadow-sm uppercase tracking-wider scale-90 origin-top-left">
              {discountPercent}% OFF
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex flex-col flex-1">
          {/* Category */}
          {product.category && (
            <span className="text-[6.5px] font-extrabold text-pink-500 uppercase tracking-widest block mb-0.5 leading-none">
              {product.category.name}
            </span>
          )}

          {/* Title - Fixed height and tiny premium font */}
          <h3 className="font-bold text-gray-800 text-[9.5px] line-clamp-2 leading-tight h-[24px] overflow-hidden group-hover:text-pink-600 transition-colors duration-200">
            {product.name}
          </h3>

          {/* Weight / Pack size */}
          <span className="text-[8px] text-gray-400 font-bold block mt-0.5 mb-1 leading-none">
            {weightStr}
          </span>

          {/* Price & Buy Section */}
          <div className="flex items-center justify-between mt-auto pt-1 border-t border-gray-50">
            {/* Price Area */}
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-gray-900 leading-none">
                ৳{effectivePrice.toLocaleString()}
              </span>
              {discountPercent > 0 && (
                <span className="text-[8px] text-gray-400 line-through leading-none mt-0.5 decoration-gray-300">
                  ৳{price.toLocaleString()}
                </span>
              )}
            </div>

            {/* ADD Button */}
            <button
              onClick={handleAddToCart}
              className="px-2 py-0.5 text-[8.5px] font-black text-pink-500 bg-white hover:bg-pink-50 border border-pink-200 rounded hover:border-pink-300 transition-all flex items-center justify-center cursor-pointer shadow-sm active:scale-95 duration-200 uppercase tracking-widest"
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

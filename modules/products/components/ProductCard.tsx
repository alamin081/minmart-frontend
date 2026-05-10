'use client';

import React from 'react';
import Link from 'next/link';
import { ROUTES } from '@/config/routes';
import type { Product } from '@/types/product.types';

export const ProductCard = ({ product }: { product: Product }) => {
  const firstImage = product.images?.[0] as any;
  const imageBase64 =
    firstImage?.image_url
      ? firstImage.image_url
      : firstImage?.image_data
      ? `data:image/png;base64,${Buffer.from(firstImage.image_data.data).toString('base64')}`
      : '/placeholder.png';

  return (
    <Link href={ROUTES.PRODUCT_DETAIL(product.id)}>
      <div className="border p-4 rounded shadow-md w-64 cursor-pointer hover:shadow-lg transition bg-white">
        <img
          src={imageBase64}
          alt={product.name}
          className="w-full h-48 object-cover mb-2 rounded"
        />
        <h2 className="font-bold text-lg text-gray-800">{product.name}</h2>
        <p className="text-gray-600 text-sm line-clamp-2">{product.description}</p>
        <div className="mt-2">
          <span className="line-through text-gray-400 mr-2">৳{product.price}</span>
          <span className="text-green-600 font-semibold">৳{product.discount_price}</span>
        </div>
        <p className="text-gray-500 text-xs mt-1">SKU: {product.sku}</p>
      </div>
    </Link>
  );
};

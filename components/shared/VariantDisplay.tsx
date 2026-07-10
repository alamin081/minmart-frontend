/**
 * VariantDisplay — Reusable variant price/unit display
 * Used in product list, product detail summary, order items
 */

import type { ProductVariant } from '@/types/product.types';
import { formatVariantUnit, calculateDiscountPercent } from '@/types/product.types';

interface VariantDisplayProps {
  variant: ProductVariant;
  showDiscount?: boolean;
  showDefault?: boolean;
  size?: 'sm' | 'md';
}

export function VariantDisplay({
  variant,
  showDiscount = true,
  showDefault = true,
  size = 'md',
}: VariantDisplayProps) {
  const hasDiscount =
    variant.compare_at_price != null &&
    Number(variant.compare_at_price) > Number(variant.price);
  const discountPercent = hasDiscount
    ? calculateDiscountPercent(Number(variant.compare_at_price), Number(variant.price))
    : 0;

  const unitDisplay = formatVariantUnit(variant);
  const isSmall = size === 'sm';

  return (
    <div className={`flex items-center gap-2 flex-wrap ${isSmall ? 'text-xs' : 'text-sm'}`}>
      {/* Unit/Size badge */}
      <span
        className={`font-semibold px-2 py-0.5 rounded-md bg-violet-50 text-violet-700 ${
          isSmall ? 'text-[10px]' : 'text-xs'
        }`}
      >
        {unitDisplay}
      </span>

      {/* Price */}
      <div className="flex items-center gap-1.5">
        {hasDiscount && showDiscount && (
          <span className="text-gray-400 line-through text-xs">
            ৳{Number(variant.compare_at_price).toLocaleString()}
          </span>
        )}
        <span
          className={`font-bold ${
            hasDiscount ? 'text-emerald-700' : 'text-gray-800'
          }`}
        >
          ৳{Number(variant.price).toLocaleString()}
        </span>
      </div>

      {/* Discount badge */}
      {hasDiscount && showDiscount && discountPercent > 0 && (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-50 text-red-600">
          {discountPercent}% OFF
        </span>
      )}

      {/* Default badge */}
      {variant.is_default && showDefault && (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-600 uppercase">
          Default
        </span>
      )}
    </div>
  );
}

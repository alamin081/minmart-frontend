/**
 * PriceDisplay — Handles compare_at_price strike-through + discount badge
 * Shows: "~~৳100~~ ৳75 (25% OFF)" or "৳75 / 500 GM"
 */

import { calculateDiscountPercent, formatVariantUnit, type ProductVariant } from '@/types/product.types';

interface PriceDisplayProps {
  price: number;
  compareAtPrice?: number | null;
  /** Show unit display alongside price, e.g. "৳75 / 500 GM" */
  variant?: Pick<ProductVariant, 'quantity' | 'unit' | 'name'>;
  size?: 'sm' | 'md' | 'lg';
  showDiscount?: boolean;
  className?: string;
}

export function PriceDisplay({
  price,
  compareAtPrice,
  variant,
  size = 'md',
  showDiscount = true,
  className = '',
}: PriceDisplayProps) {
  const hasDiscount = compareAtPrice != null && Number(compareAtPrice) > Number(price);
  const discountPercent = hasDiscount
    ? calculateDiscountPercent(Number(compareAtPrice), Number(price))
    : 0;

  const unitDisplay = variant ? formatVariantUnit(variant) : null;

  const sizeClasses = {
    sm: { price: 'text-xs', mrp: 'text-[10px]', badge: 'text-[9px] px-1 py-0.5', unit: 'text-[10px]' },
    md: { price: 'text-sm', mrp: 'text-xs', badge: 'text-[10px] px-1.5 py-0.5', unit: 'text-xs' },
    lg: { price: 'text-base', mrp: 'text-sm', badge: 'text-xs px-2 py-0.5', unit: 'text-sm' },
  };

  const s = sizeClasses[size];

  return (
    <div className={`flex items-center gap-1.5 flex-wrap ${className}`}>
      {/* Strike-through MRP */}
      {hasDiscount && showDiscount && (
        <span className={`text-gray-400 line-through ${s.mrp}`}>
          ৳{Number(compareAtPrice).toLocaleString()}
        </span>
      )}

      {/* Selling price */}
      <span className={`font-bold ${hasDiscount ? 'text-emerald-700' : 'text-gray-800'} ${s.price}`}>
        ৳{Number(price).toLocaleString()}
      </span>

      {/* Unit display */}
      {unitDisplay && (
        <>
          <span className={`text-gray-300 ${s.mrp}`}>/</span>
          <span className={`font-semibold px-1.5 py-0.5 rounded-md bg-violet-50 text-violet-700 ${s.unit}`}>
            {unitDisplay}
          </span>
        </>
      )}

      {/* Discount badge */}
      {hasDiscount && showDiscount && discountPercent > 0 && (
        <span className={`font-bold rounded-full bg-red-50 text-red-600 ${s.badge}`}>
          {discountPercent}% OFF
        </span>
      )}
    </div>
  );
}

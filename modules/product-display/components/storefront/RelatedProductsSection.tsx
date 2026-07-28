/**
 * RelatedProductsSection — Horizontal scroller of related product cards.
 * Uses existing ProductCard component.
 */
'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRelatedProducts } from '../../hooks/useRelatedProducts';
import { ProductCard } from '@/modules/products/components/ProductCard';

interface RelatedProductsSectionProps {
  title: string;
  productId: number;
}

export function RelatedProductsSection({ title, productId }: RelatedProductsSectionProps) {
  const { data: related, isLoading } = useRelatedProducts(productId);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-800">{title}</h3>
        </div>
        <div className="px-5 py-6 flex gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="w-40 h-56 bg-gray-100 rounded-xl animate-pulse flex-shrink-0" />
          ))}
        </div>
      </div>
    );
  }

  if (!related || related.length === 0) return null;

  const scrollLeft = () => scrollRef.current?.scrollBy({ left: -320, behavior: 'smooth' });
  const scrollRight = () => scrollRef.current?.scrollBy({ left: 320, behavior: 'smooth' });

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-800">{title}</h3>
        <div className="flex gap-1">
          <button
            onClick={scrollLeft}
            className="p-1.5 rounded-lg border border-gray-200 hover:bg-white text-gray-500 hover:text-gray-700 transition-colors"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            onClick={scrollRight}
            className="p-1.5 rounded-lg border border-gray-200 hover:bg-white text-gray-500 hover:text-gray-700 transition-colors"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="flex gap-3 px-5 py-4 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-200"
      >
        {related.map((rel) => (
          <div key={rel.id} className="w-40 flex-shrink-0">
            <ProductCard product={rel.related} />
          </div>
        ))}
      </div>
    </div>
  );
}

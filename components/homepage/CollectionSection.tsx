/**
 * CollectionSection — Zepto-style horizontal scroll section for a single collection
 *
 * Shows: section header (icon + name + "See All →") + horizontal scrollable product cards
 * Renders nothing if collection has no products.
 */
'use client';

import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';
import { ProductCard } from '@/modules/products/components/ProductCard';

interface CollectionSectionProps {
  collection: {
    id: number;
    name: string;
    slug: string;
    description?: string;
    image_url?: string;
    products: any[];
    total_products: number;
  };
}

export function CollectionSection({ collection }: CollectionSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeftBtn, setShowLeftBtn] = useState(false);
  const [showRightBtn, setShowRightBtn] = useState(true);

  const checkScrollLimits = () => {
    const el = scrollRef.current;
    if (!el) return;
    setShowLeftBtn(el.scrollLeft > 5);
    const canScrollRight = el.scrollWidth - el.clientWidth - el.scrollLeft > 5;
    setShowRightBtn(canScrollRight);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    checkScrollLimits();
    
    el.addEventListener('scroll', checkScrollLimits);
    window.addEventListener('resize', checkScrollLimits);
    
    return () => {
      el.removeEventListener('scroll', checkScrollLimits);
      window.removeEventListener('resize', checkScrollLimits);
    };
  }, [collection.products]);

  const handleScroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    
    const scrollAmount = el.clientWidth * 0.75;
    el.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  if (!collection.products || collection.products.length === 0) return null;

  return (
    <section className="py-4">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-3 px-0.5">
        <div className="flex items-center gap-2.5">
          {collection.image_url ? (
            <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 border border-gray-100">
              <img
                src={`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000/api/v1'}/collections/${collection.id}/image/raw`}
                alt={collection.name}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-sm">
              <LayoutGrid className="text-white" size={14} />
            </div>
          )}
          <div>
            <h2 className="text-base font-bold text-gray-900 leading-tight">
              {collection.name}
            </h2>
            {collection.description && (
              <p className="text-[11px] text-gray-400 line-clamp-1 leading-tight mt-0.5">
                {collection.description}
              </p>
            )}
          </div>
        </div>
        <Link
          href={`/collections/${collection.slug}`}
          className="flex items-center gap-0.5 text-xs font-semibold text-violet-600 hover:text-violet-800 transition-colors flex-shrink-0"
        >
          See All
          <ChevronRight size={14} />
        </Link>
      </div>

      {/* Horizontal Scroll Product Row Wrapper */}
      <div className="relative group">
        {/* Left Scroll Button */}
        {showLeftBtn && (
          <button
            onClick={() => handleScroll('left')}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/95 text-gray-700 rounded-full w-8 h-8 flex items-center justify-center shadow-lg border border-gray-100 hover:bg-white hover:text-black z-10 transition-all duration-200 cursor-pointer active:scale-90"
          >
            <ChevronLeft size={18} strokeWidth={2.5} />
          </button>
        )}

        {/* Right Scroll Button */}
        {showRightBtn && (
          <button
            onClick={() => handleScroll('right')}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/95 text-gray-700 rounded-full w-8 h-8 flex items-center justify-center shadow-lg border border-gray-100 hover:bg-white hover:text-black z-10 transition-all duration-200 cursor-pointer active:scale-90"
          >
            <ChevronRight size={18} strokeWidth={2.5} />
          </button>
        )}

        <div
          ref={scrollRef}
          className="flex gap-2.5 overflow-x-auto hide-scrollbar pb-1 -mx-1 px-1 scroll-smooth"
        >
          {collection.products.map((product: any) => (
            <div
              key={product.id}
              className="flex-shrink-0"
              style={{ width: 'clamp(140px, 32vw, 180px)' }}
            >
              <ProductCard product={product} />
            </div>
          ))}

          {/* "See more" card if there are more products */}
          {collection.total_products > collection.products.length && (
            <Link
              href={`/collections/${collection.slug}`}
              className="flex-shrink-0 flex flex-col items-center justify-center bg-gradient-to-br from-violet-50 to-purple-50 rounded-lg border border-violet-100 hover:border-violet-300 transition-all"
              style={{ width: 'clamp(140px, 32vw, 180px)', minHeight: '200px' }}
            >
              <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center mb-2">
                <ChevronRight className="text-violet-600" size={18} />
              </div>
              <span className="text-xs font-bold text-violet-700">
                +{collection.total_products - collection.products.length} more
              </span>
              <span className="text-[10px] text-violet-500 mt-0.5">See All</span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

// ─── Skeleton variant ──────────────────────────────────────────

export function CollectionSectionSkeleton() {
  return (
    <section className="py-4 animate-pulse">
      <div className="flex items-center justify-between mb-3 px-0.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gray-100" />
          <div className="h-4 bg-gray-100 rounded w-32" />
        </div>
        <div className="h-3 bg-gray-100 rounded w-14" />
      </div>
      <div className="flex gap-2.5 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="flex-shrink-0 rounded-lg bg-gray-50 border border-gray-100"
            style={{ width: 'clamp(140px, 32vw, 180px)', height: '240px' }}
          />
        ))}
      </div>
    </section>
  );
}

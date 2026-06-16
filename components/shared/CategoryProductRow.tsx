/**
 * CategoryProductRow — Horizontal scroll product section for a single category
 * Shows section header + "See All" + scrollable product cards
 */
'use client';

import { useEffect, useState, useRef } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { productApi } from '@/lib/api';
import { ProductCard } from '@/modules/products/components/ProductCard';
import type { Product, Category } from '@/types/product.types';

interface CategoryProductRowProps {
  category: Category;
  onSeeAll: (categoryId: number) => void;
}

export function CategoryProductRow({ category, onSeeAll }: CategoryProductRowProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await productApi.getAll({ category_id: category.id, limit: 12, status: 'ACTIVE' });
        const list = Array.isArray(res) ? res : (res.data || []);
        if (!cancelled) setProducts(list);
      } catch {
        // Silent fail
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [category.id]);

  const scroll = (dir: 'left' | 'right') => {
    scrollRef.current?.scrollBy({ left: dir === 'left' ? -280 : 280, behavior: 'smooth' });
  };

  // Don't render section if no products
  if (!loading && products.length === 0) return null;

  return (
    <section className="py-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <h2 className="text-base font-bold text-gray-900">{category.name}</h2>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex gap-1">
            <button onClick={() => scroll('left')} className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors">
              <ChevronLeft size={14} className="text-gray-500" />
            </button>
            <button onClick={() => scroll('right')} className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors">
              <ChevronRight size={14} className="text-gray-500" />
            </button>
          </div>
          <button
            onClick={() => onSeeAll(category.id)}
            className="flex items-center gap-0.5 text-xs font-semibold text-pink-600 hover:text-pink-700 transition-colors"
          >
            See All <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Scrollable product row */}
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory"
      >
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="snap-start flex-shrink-0 w-[160px] sm:w-[180px] rounded-xl border border-gray-100 bg-white animate-pulse overflow-hidden">
                <div className="aspect-square bg-gray-100" />
                <div className="p-3 space-y-2">
                  <div className="h-2 bg-gray-100 rounded w-12" />
                  <div className="h-3 bg-gray-100 rounded w-full" />
                  <div className="h-3 bg-gray-100 rounded w-3/4" />
                  <div className="h-4 bg-gray-100 rounded w-16 mt-2" />
                </div>
              </div>
            ))
          : products.map((product) => (
              <div key={product.id} className="snap-start flex-shrink-0 w-[160px] sm:w-[180px]">
                <ProductCard product={product} />
              </div>
            ))}
      </div>
    </section>
  );
}

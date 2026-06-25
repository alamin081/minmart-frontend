'use client';

import { ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ProductCard } from '@/modules/products/components/ProductCard';
import type { Category, Product } from '@/types/product.types';

interface CategoryProductRowProps {
  category: Category;
  products: Product[];
  isLoading: boolean;
}

export function CategoryProductRow({
  category,
  products = [],
  isLoading,
}: CategoryProductRowProps) {
  const router = useRouter();

  if (isLoading) {
    return <CategoryProductRowSkeleton name={category.name} />;
  }

  const rootSlug = category.path ? category.path.split('/')[0] : category.slug;
  const isSub = (category.level ?? 1) > 1;
  const targetUrl = isSub ? `/categories/${rootSlug}?sub=${category.id}` : `/categories/${category.slug}`;

  return (
    <section className="py-3">
      <div className="flex items-center justify-between mb-2 px-1">
        <h2 className="text-sm font-bold text-gray-900">{category.name}</h2>
        <button
          onClick={() => router.push(targetUrl)}
          className="flex items-center gap-0.5 text-xs font-bold text-pink-600 hover:text-pink-700 transition-colors cursor-pointer"
        >
          See All <ChevronRight size={14} />
        </button>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide snap-x">
        {products.slice(0, 10).map((p) => (
          <div key={p.id} className="snap-start flex-shrink-0 w-[140px] sm:w-[160px]">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}

function CategoryProductRowSkeleton({ name }: { name: string }) {
  return (
    <section className="py-3">
      <div className="flex items-center justify-between mb-2 px-1">
        <h2 className="text-sm font-bold text-gray-900">{name}</h2>
        <div className="w-12 h-4 bg-gray-100 rounded animate-pulse" />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="flex-shrink-0 w-[140px] sm:w-[160px] rounded-xl border border-gray-100 bg-white animate-pulse overflow-hidden"
          >
            <div className="aspect-square bg-gray-100" />
            <div className="p-2.5 space-y-2">
              <div className="h-2 bg-gray-100 rounded w-10" />
              <div className="h-3 bg-gray-100 rounded w-full" />
              <div className="h-3 bg-gray-100 rounded w-3/4" />
              <div className="h-3 bg-gray-100 rounded w-14 mt-1" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

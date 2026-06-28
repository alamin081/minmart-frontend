'use client';

import { useEffect, useRef } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { productApi } from '@/lib/api/product.api';
import { ProductCard } from '@/modules/products/components/ProductCard';

export function AllProductsGrid() {
  const sentinelRef = useRef<HTMLDivElement>(null);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['products', 'infinite-grid'],
    queryFn: ({ pageParam = 1 }) => productApi.getAll({ page: pageParam, limit: 20 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const next = lastPage.meta.page + 1;
      return next <= lastPage.meta.totalPages ? next : undefined;
    },
    staleTime: 30_000,
  });

  const products = data?.pages.flatMap((page) => page.data) || [];

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      {
        rootMargin: '100px', // Fetch page slightly before reaching the bottom
      }
    );

    observer.observe(sentinel);

    return () => {
      observer.unobserve(sentinel);
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) {
    return (
      <section className="py-4">
        <h2 className="text-base font-bold text-gray-900 mb-3 px-1">All Products</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-gray-100 bg-white animate-pulse overflow-hidden"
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

  if (isError) {
    return (
      <section className="py-8 text-center">
        <p className="text-sm text-red-500 font-semibold">Failed to load products.</p>
        <button
          onClick={() => refetch()}
          className="mt-4 px-5 py-2 bg-pink-500 text-white rounded-full text-xs font-bold hover:bg-pink-600 transition-colors shadow-sm"
        >
          Try Again
        </button>
      </section>
    );
  }

  return (
    <section className="py-4">
      <h2 className="text-base font-bold text-gray-900 mb-3 px-1">All Products</h2>

      {products.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <div className="text-4xl mb-3">📦</div>
          <p className="text-sm text-gray-500 font-semibold">No products available yet</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Sentinel element for infinite scroll */}
          <div ref={sentinelRef} className="h-10 flex items-center justify-center mt-8">
            {isFetchingNextPage && (
              <div className="flex items-center gap-2 text-xs font-bold text-gray-500">
                <Loader2 size={14} className="animate-spin text-pink-500" />
                Loading More...
              </div>
            )}
          </div>

          {!hasNextPage && products.length > 0 && (
            <p className="text-center text-[10px] text-gray-400 font-semibold mt-8">
              You've seen all products
            </p>
          )}
        </>
      )}
    </section>
  );
}

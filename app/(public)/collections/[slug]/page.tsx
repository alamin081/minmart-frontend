/**
 * Collection Detail Page — /collections/[slug]
 * Clean, full-width Zepto-style product grid
 */
'use client';

import { Suspense, useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Package, ArrowUpDown } from 'lucide-react';
import { ProductCard } from '@/modules/products/components/ProductCard';
import { useCollection } from '@/hooks/use-collections';

type SortOption = 'default' | 'price_asc' | 'price_desc' | 'rating' | 'newest';

export default function CollectionDetailPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-44 sm:h-52 bg-gray-100 rounded-2xl md:rounded-3xl" />
          <div className="h-6 bg-gray-100 rounded-lg w-48" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-gray-100 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    }>
      <CollectionDetailContent />
    </Suspense>
  );
}

function CollectionDetailContent() {
  const params = useParams();
  const slug = params.slug as string;
  const { data: collection, isLoading: loading, error } = useCollection(slug);

  const [sort, setSort] = useState<SortOption>('default');
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 24;

  // Extract products from collection
  const allProducts = useMemo(() => {
    if (!collection?.collection_products) return [];
    return [...collection.collection_products]
      .sort((a, b) => a.display_order - b.display_order)
      .map((cp) => cp.product)
      .filter(Boolean);
  }, [collection]);

  // Sort
  const sortedProducts = useMemo(() => {
    const list = [...allProducts];
    switch (sort) {
      case 'price_asc':
        return list.sort((a, b) => (a.price || 0) - (b.price || 0));
      case 'price_desc':
        return list.sort((a, b) => (b.price || 0) - (a.price || 0));
      case 'rating':
        return list.sort((a, b) => (b.average_rating || 0) - (a.average_rating || 0));
      case 'newest':
        return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      default:
        return list;
    }
  }, [allProducts, sort]);

  // Paginate
  const totalPages = Math.ceil(sortedProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = sortedProducts.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-44 sm:h-52 bg-gray-100 rounded-2xl md:rounded-3xl" />
          <div className="h-6 bg-gray-100 rounded-lg w-48" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-gray-100 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !collection) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-red-50 flex items-center justify-center">
          <Package className="text-red-300" size={28} />
        </div>
        <p className="text-sm font-semibold text-gray-700">Collection not found</p>
        <p className="text-xs text-gray-400 mt-1">{error?.message || 'The collection you are looking for does not exist.'}</p>
        <Link href="/collections" className="inline-block mt-4 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors">
          Browse Collections
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-5 sm:py-6 pb-24">
      {/* Modern, Eye-Catching Header (No Harsh Lines) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
              {collection.name}
            </h1>
            <span className="inline-flex items-center text-xs font-bold text-emerald-700 bg-emerald-50/90 px-3 py-1 rounded-full border border-emerald-200/60 shadow-xs">
              {allProducts.length} {allProducts.length === 1 ? 'item' : 'items'}
            </span>
          </div>
          {collection.description && collection.description.toLowerCase() !== collection.name.toLowerCase() && (
            <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
              {collection.description}
            </p>
          )}
        </div>

        {/* Eye-catching Minimal Sort Dropdown */}
        <div className="flex items-center gap-2 bg-white border border-gray-200 hover:border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-700 shadow-xs transition-all self-start sm:self-auto cursor-pointer">
          <ArrowUpDown size={13} className="text-emerald-600" />
          <span className="text-gray-400 font-medium hidden sm:inline">Sort:</span>
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value as SortOption); setPage(1); }}
            className="text-xs font-bold text-gray-800 bg-transparent focus:outline-none cursor-pointer pr-1"
          >
            <option value="default">Default Order</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="newest">Newest First</option>
          </select>
        </div>
      </div>

      {/* Full-width Zepto-style Responsive Product Grid */}
      {paginatedProducts.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <Package className="mx-auto text-gray-200 mb-3" size={48} />
          <p className="text-sm font-bold text-gray-700">No products in this collection</p>
          <Link href="/" className="inline-block mt-3 text-xs font-bold text-emerald-600 hover:text-emerald-700">
            Return to Home
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-5">
            {paginatedProducts.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page <= 1}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 transition-colors cursor-pointer"
              >
                Previous
              </button>
              <span className="text-xs font-medium text-gray-500 px-2">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 transition-colors cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

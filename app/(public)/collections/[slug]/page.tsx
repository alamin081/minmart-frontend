/**
 * Collection Detail Page — /collections/[slug]
 * Displays collection banner, description, and product grid
 */
'use client';

import { Suspense, useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Package, ArrowUpDown, Loader2 } from 'lucide-react';
import { ProductCard } from '@/modules/products/components/ProductCard';
import { TagFilter } from '@/components/shared/TagFilter';
import { useCollection } from '@/hooks/use-collections';

type SortOption = 'default' | 'price_asc' | 'price_desc' | 'rating' | 'newest';

export default function CollectionDetailPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-4 bg-gray-100 rounded w-48" />
          <div className="h-56 bg-gray-100 rounded-2xl" />
          <div className="h-8 bg-gray-100 rounded-lg w-64" />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="h-48 bg-gray-100 rounded-xl" />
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
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 20;

  // Extract products from collection
  const allProducts = useMemo(() => {
    if (!collection?.collection_products) return [];
    return [...collection.collection_products]
      .sort((a, b) => a.display_order - b.display_order)
      .map((cp) => cp.product)
      .filter(Boolean);
  }, [collection]);

  // Filter by tags
  const filteredProducts = useMemo(() => {
    let products = allProducts;
    if (selectedTags.length > 0) {
      products = products.filter((p: any) =>
        p.tags?.some((t: any) => selectedTags.includes(t.tag || t)),
      );
    }
    return products;
  }, [allProducts, selectedTags]);

  // Sort
  const sortedProducts = useMemo(() => {
    const list = [...filteredProducts];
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
  }, [filteredProducts, sort]);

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
          <div className="h-4 bg-gray-100 rounded w-48" />
          <div className="h-56 bg-gray-100 rounded-2xl" />
          <div className="h-8 bg-gray-100 rounded-lg w-64" />
          <div className="h-4 bg-gray-100 rounded w-full max-w-lg" />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="h-48 bg-gray-100 rounded-xl" />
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
        <p className="text-sm font-semibold text-gray-500">Collection not found</p>
        <p className="text-xs text-gray-400 mt-1">{error?.message || 'The collection you are looking for does not exist.'}</p>
        <Link href="/collections" className="inline-block mt-4 px-4 py-2 bg-violet-600 text-white rounded-xl text-sm font-semibold hover:bg-violet-700 transition-colors">
          Browse Collections
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-gray-400 mb-4">
        <Link href="/" className="hover:text-violet-600 transition-colors">Home</Link>
        <span>/</span>
        <Link href="/collections" className="hover:text-violet-600 transition-colors">Collections</Link>
        <span>/</span>
        <span className="text-gray-700 font-medium truncate max-w-[200px]">{collection.name}</span>
      </nav>

      {/* Banner */}
      <div className="relative h-48 md:h-56 rounded-2xl overflow-hidden mb-6">
        {collection.image_url ? (
          <img
            src={collection.image_url}
            alt={collection.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-violet-200 via-purple-100 to-fuchsia-200 flex items-center justify-center">
            <Package className="text-violet-300" size={64} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <div className="absolute bottom-4 left-5 right-5">
          <h1 className="text-2xl md:text-3xl font-bold text-white drop-shadow-md">
            {collection.name}
          </h1>
          {collection.description && (
            <p className="text-sm text-white/80 mt-1 max-w-2xl line-clamp-2">
              {collection.description}
            </p>
          )}
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs font-bold text-white/90 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
              {allProducts.length} products
            </span>
            <span className={`text-xs font-bold px-3 py-1 rounded-full backdrop-blur-sm ${
              collection.type === 'auto' ? 'bg-blue-500/60 text-white' : 'bg-white/20 text-white/90'
            }`}>
              {collection.type === 'auto' ? '⚡ Auto-updated' : '✋ Curated'}
            </span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500">
          {filteredProducts.length === allProducts.length
            ? `${allProducts.length} products`
            : `Showing ${filteredProducts.length} of ${allProducts.length} products`}
        </p>
        <div className="flex items-center gap-2">
          <ArrowUpDown size={14} className="text-gray-400" />
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value as SortOption); setPage(1); }}
            className="text-sm text-gray-700 bg-white border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-violet-300 cursor-pointer"
          >
            <option value="default">Collection Order</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="newest">Newest First</option>
          </select>
        </div>
      </div>

      {/* Content: Sidebar + Grid */}
      <div className="flex gap-6">
        {/* Sidebar */}
        <aside className="hidden md:block w-56 flex-shrink-0">
          <div className="sticky top-32 bg-white rounded-2xl border border-gray-100 p-4">
            <Suspense fallback={<div className="animate-pulse h-40 bg-gray-50 rounded-lg" />}>
              <TagFilter
                onFilterChange={(tags) => { setSelectedTags(tags); setPage(1); }}
                syncUrl={false}
              />
            </Suspense>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {paginatedProducts.length === 0 ? (
            <div className="text-center py-16">
              <Package className="mx-auto text-gray-200 mb-3" size={40} />
              <p className="text-sm text-gray-500 font-medium">No products match your filters</p>
              {selectedTags.length > 0 && (
                <button
                  onClick={() => setSelectedTags([])}
                  className="mt-2 text-xs text-violet-600 hover:text-violet-800 font-medium"
                >
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2">
                {paginatedProducts.map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page <= 1}
                    className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 transition-colors"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-gray-500">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page >= totalPages}
                    className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

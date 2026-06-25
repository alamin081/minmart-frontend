/**
 * ============================================================
 * Category Detail Page — Sidebar layout with descendant products
 * LEFT: Category tree sidebar (nested subcategories)
 * RIGHT: Product grid (filtered by selected category + descendants)
 * ============================================================
 */
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Loader2, AlertCircle } from 'lucide-react';
import { CategorySidebar } from '@/components/navigation/CategorySidebar';
import { CategoryBreadcrumb } from '@/components/navigation/CategoryBreadcrumb';
import { ProductCard } from '@/modules/products/components/ProductCard';
import { useCategoryPageData } from '@/hooks/useCategoryPageData';
import { useCategoryProducts } from '@/hooks/useCategoryProducts';
import { useCategoryTree } from '@/hooks/useCategoryTree';
import { getCategoryPath } from '@/utils/category-tree.utils';
import type { Product } from '@/types/product.types';

export default function CategoryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = params?.slug as string;

  // ── Parse query params ──────────────────────────────
  const subParam = searchParams.get('sub');
  const sortParam = searchParams.get('sort') || 'created_at-DESC';
  const minPriceParam = searchParams.get('minPrice');
  const maxPriceParam = searchParams.get('maxPrice');
  const inStockParam = searchParams.get('inStock');
  const pageParam = searchParams.get('page') || '1';

  const selectedCategoryId = subParam ? parseInt(subParam, 10) : undefined;
  const page = parseInt(pageParam, 10);
  const [sortBy, sortOrder] = sortParam.split('-');

  // Local price input state to prevent API spam on typing
  const [minPriceInput, setMinPriceInput] = useState(minPriceParam || '');
  const [maxPriceInput, setMaxPriceInput] = useState(maxPriceParam || '');

  // Keep local inputs in sync with URL parameters
  useEffect(() => {
    setMinPriceInput(minPriceParam || '');
  }, [minPriceParam]);

  useEffect(() => {
    setMaxPriceInput(maxPriceParam || '');
  }, [maxPriceParam]);

  // ── Fetch page bootstrap data ───────────────────────
  const {
    data: pageData,
    isLoading: isPageLoading,
    error: pageError,
    refetch: refetchPageData,
  } = useCategoryPageData(slug);

  // Redirect subcategory pages to their root category with a ?sub= query parameter
  // to ensure URL consistency and proper category tree behavior in the sidebar.
  useEffect(() => {
    if (pageData?.category && pageData?.breadcrumb && pageData.breadcrumb.length > 1) {
      const rootCat = pageData.breadcrumb[0];
      const targetCat = pageData.category;
      if (targetCat.id !== rootCat.id) {
        const nextParams = new URLSearchParams(searchParams.toString());
        nextParams.set('sub', targetCat.id.toString());
        nextParams.set('page', '1');
        router.replace(`/categories/${rootCat.slug}?${nextParams.toString()}`);
      }
    }
  }, [pageData, searchParams, router]);

  // ── Fetch full category tree (client-side reconstructed) ──
  const {
    data: allCategories = [],
    isLoading: isTreeLoading,
    error: treeError,
  } = useCategoryTree();

  // Find L1 root category inside our reconstructed client-side tree
  const rootCategory = useMemo(() => {
    const directMatch = allCategories.find((c) => c.slug === slug);
    if (directMatch) return directMatch;

    // If no direct L1 match, it might be a subcategory.
    // Try to find the root parent from the backend-provided breadcrumbs.
    if (pageData?.breadcrumb && pageData.breadcrumb.length > 0) {
      const rootSlug = pageData.breadcrumb[0].slug;
      return allCategories.find((c) => c.slug === rootSlug);
    }
    return undefined;
  }, [allCategories, slug, pageData]);

  // ── Fetch products (based on selected subcategory or active filters) ──
  const isDefaultParams =
    !selectedCategoryId &&
    sortParam === 'created_at-DESC' &&
    !minPriceParam &&
    !maxPriceParam &&
    !inStockParam &&
    page === 1;

  const productsParams = useMemo(() => ({
    page,
    limit: 20,
    sortBy: sortBy || 'created_at',
    sortOrder: (sortOrder as 'ASC' | 'DESC') || 'DESC',
    minPrice: minPriceParam ? parseFloat(minPriceParam) : undefined,
    maxPrice: maxPriceParam ? parseFloat(maxPriceParam) : undefined,
    inStock: inStockParam === 'true' ? true : undefined,
    subCategoryId: selectedCategoryId,
  }), [page, sortBy, sortOrder, minPriceParam, maxPriceParam, inStockParam, selectedCategoryId]);

  const {
    data: productsData,
    isLoading: isProductsLoading,
    isFetching: isProductsFetching,
    error: productsError,
  } = useCategoryProducts(slug, productsParams, {
    initialData: isDefaultParams && pageData ? pageData.products : undefined,
  });

  // Calculate dynamic breadcrumb path down to the selected subcategory
  const breadcrumbPath = useMemo(() => {
    if (!rootCategory) return [];
    if (!selectedCategoryId) return [rootCategory];
    return getCategoryPath([rootCategory], selectedCategoryId);
  }, [rootCategory, selectedCategoryId]);

  // Find the selected category name
  const selectedCategoryName = useMemo(() => {
    if (!rootCategory) return '';
    if (!selectedCategoryId) return rootCategory.name;
    const path = getCategoryPath([rootCategory], selectedCategoryId);
    return path[path.length - 1]?.name || rootCategory.name;
  }, [rootCategory, selectedCategoryId]);

  // ── Handlers ────────────────────────────────────────
  const handleCategorySelect = (categoryId: number) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    if (rootCategory && categoryId === rootCategory.id) {
      nextParams.delete('sub');
    } else {
      nextParams.set('sub', categoryId.toString());
    }
    nextParams.set('page', '1'); // Reset to page 1 on category change
    router.replace(`/categories/${slug}?${nextParams.toString()}`, { scroll: false });
  };

  const handleSortChange = (value: string) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    if (!value) {
      nextParams.delete('sort');
    } else {
      nextParams.set('sort', value);
    }
    nextParams.set('page', '1');
    router.replace(`/categories/${slug}?${nextParams.toString()}`, { scroll: false });
  };

  const handlePriceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextParams = new URLSearchParams(searchParams.toString());
    if (minPriceInput) {
      nextParams.set('minPrice', minPriceInput);
    } else {
      nextParams.delete('minPrice');
    }
    if (maxPriceInput) {
      nextParams.set('maxPrice', maxPriceInput);
    } else {
      nextParams.delete('maxPrice');
    }
    nextParams.set('page', '1');
    router.replace(`/categories/${slug}?${nextParams.toString()}`, { scroll: false });
  };

  const handleStockToggle = (checked: boolean) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    if (checked) {
      nextParams.set('inStock', 'true');
    } else {
      nextParams.delete('inStock');
    }
    nextParams.set('page', '1');
    router.replace(`/categories/${slug}?${nextParams.toString()}`, { scroll: false });
  };

  const handleClearFilters = () => {
    setMinPriceInput('');
    setMaxPriceInput('');
    router.replace(`/categories/${slug}`, { scroll: false });
  };

  const handlePageChange = (newPage: number) => {
    const totalPages = productsData?.meta?.totalPages || 1;
    if (newPage < 1 || newPage > totalPages) return;
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.set('page', newPage.toString());
    router.replace(`/categories/${slug}?${nextParams.toString()}`, { scroll: false });
  };

  // ── States ──────────────────────────────────────────

  // Initial loading state shows full page skeleton
  if (isPageLoading || isTreeLoading) {
    return <FullPageSkeleton />;
  }

  // Error fetching base page data
  if (pageError || treeError) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 py-16 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-50 text-red-500 mb-4">
          <AlertCircle size={24} />
        </div>
        <h2 className="text-xl font-bold text-gray-800">Failed to load category data</h2>
        <p className="text-sm text-gray-500 mt-2">
          {pageError instanceof Error ? pageError.message : 'An error occurred while fetching category information.'}
        </p>
        <button
          onClick={() => {
            refetchPageData();
          }}
          className="mt-6 px-6 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-full text-xs font-bold transition-all shadow-md shadow-pink-100"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Category does not exist
  if (!rootCategory) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">🔍</div>
        <h2 className="text-xl font-bold text-gray-800">Category Not Found</h2>
        <p className="text-sm text-gray-400 mt-2">This category does not exist or has been removed.</p>
        <Link
          href="/"
          className="mt-6 inline-block px-6 py-2.5 bg-pink-500 hover:bg-pink-600 text-white rounded-full text-xs font-bold transition-all shadow-md"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const products = productsData?.data || [];
  const meta = productsData?.meta || { total: 0, page: 1, limit: 20, totalPages: 0 };
  const showProductsSkeleton = isProductsLoading || isProductsFetching;

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-4 py-4">
      {/* Breadcrumbs */}
      <CategoryBreadcrumb
        breadcrumbs={breadcrumbPath}
        onCategorySelect={handleCategorySelect}
      />

      <div className="flex gap-6">
        {/* Left Sidebar Tree */}
        <CategorySidebar
          rootCategory={rootCategory}
          subcategoryTree={rootCategory.children || []}
          selectedCategoryId={selectedCategoryId || rootCategory.id}
          onCategorySelect={handleCategorySelect}
        />

        {/* Main Content Area */}
        <div className="flex-1 min-w-0">
          {/* Header and Sorting */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 px-1">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                {selectedCategoryName}
              </h1>
              {!showProductsSkeleton && (
                <p className="text-xs text-gray-400 mt-1">
                  {meta.total} product{meta.total !== 1 ? 's' : ''} found
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <span className="text-xs text-gray-400 font-medium">Sort By:</span>
              <select
                value={sortParam}
                onChange={(e) => handleSortChange(e.target.value)}
                className="text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 font-semibold focus:outline-none focus:ring-2 focus:ring-pink-200"
              >
                <option value="created_at-DESC">Newest First</option>
                <option value="price-ASC">Price: Low → High</option>
                <option value="price-DESC">Price: High → Low</option>
                <option value="name-ASC">Name: A → Z</option>
                <option value="name-DESC">Name: Z → A</option>
              </select>
            </div>
          </div>

          {/* Horizontal Filter Panel */}
          <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 mb-4 flex flex-col md:flex-row gap-4 items-center justify-between">
            <form onSubmit={handlePriceSubmit} className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <span className="text-xs text-gray-500 font-semibold">Price Filter:</span>
              <input
                type="number"
                placeholder="Min"
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
                className="w-20 px-2 py-1 text-xs border border-gray-200 rounded bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-pink-500"
              />
              <span className="text-xs text-gray-400">-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
                className="w-20 px-2 py-1 text-xs border border-gray-200 rounded bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-pink-500"
              />
              <button
                type="submit"
                className="px-3 py-1 text-xs bg-gray-950 text-white font-medium rounded hover:bg-gray-800 transition-colors cursor-pointer"
              >
                Apply
              </button>
            </form>

            <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={inStockParam === 'true'}
                  onChange={(e) => handleStockToggle(e.target.checked)}
                  className="rounded border-gray-300 text-pink-500 focus:ring-pink-500 h-4 w-4"
                />
                <span className="text-xs text-gray-600 font-medium">In Stock Only</span>
              </label>

              {(minPriceParam || maxPriceParam || inStockParam) && (
                <button
                  onClick={handleClearFilters}
                  className="text-xs font-semibold text-pink-600 hover:text-pink-700 transition-colors cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Product Grid section */}
          {productsError ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
              <p className="text-sm text-red-500 font-semibold">Failed to fetch products for this selection.</p>
            </div>
          ) : showProductsSkeleton ? (
            <SkeletonGrid count={8} />
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
                {products.map((product: Product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {meta.totalPages > 1 && (
                <div className="flex items-center justify-center gap-1.5 mt-8 px-1">
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                    className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer"
                  >
                    Previous
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: meta.totalPages }).map((_, idx) => {
                      const pNum = idx + 1;
                      const isCurrent = pNum === page;
                      return (
                        <button
                          key={pNum}
                          onClick={() => handlePageChange(pNum)}
                          className={`w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            isCurrent
                              ? 'bg-pink-500 text-white shadow-sm'
                              : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {pNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === meta.totalPages}
                    className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              categoryName={selectedCategoryName}
              onBrowseAll={() => handleCategorySelect(rootCategory.id)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// ── Skeletons ─────────────────────────────────────────

function SkeletonGrid({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-gray-100 bg-white animate-pulse overflow-hidden"
        >
          <div className="aspect-square bg-gray-100" />
          <div className="p-3 space-y-2">
            <div className="h-2 bg-gray-100 rounded w-12" />
            <div className="h-3 bg-gray-100 rounded w-full" />
            <div className="h-3 bg-gray-100 rounded w-3/4" />
            <div className="h-4 bg-gray-100 rounded w-16 mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

function FullPageSkeleton() {
  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-4 py-4 animate-pulse">
      {/* Breadcrumb Skeleton */}
      <div className="h-4 bg-gray-100 rounded w-48 mb-6" />

      <div className="flex gap-6">
        {/* Sidebar Skeleton */}
        <div className="hidden lg:block w-[260px] flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-4">
            <div className="h-6 bg-gray-100 rounded w-3/4" />
            <div className="h-px bg-gray-100" />
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-4 bg-gray-100 rounded w-5/6" />
              ))}
            </div>
          </div>
        </div>

        {/* Main Content Skeleton */}
        <div className="flex-1">
          {/* Header Skeleton */}
          <div className="flex items-center justify-between mb-6">
            <div className="space-y-2">
              <div className="h-7 bg-gray-100 rounded w-32" />
              <div className="h-3 bg-gray-100 rounded w-20" />
            </div>
            <div className="h-9 bg-gray-100 rounded w-32" />
          </div>

          {/* Filter Bar Skeleton */}
          <div className="h-12 bg-gray-100 rounded-xl mb-4" />

          {/* Grid Skeleton */}
          <SkeletonGrid count={8} />
        </div>
      </div>
    </div>
  );
}

// ── Empty State ───────────────────────────────────────

function EmptyState({
  categoryName,
  onBrowseAll,
}: {
  categoryName: string;
  onBrowseAll: () => void;
}) {
  return (
    <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
      <div className="text-5xl mb-4">📦</div>
      <h2 className="text-xl font-bold text-gray-800">No products found</h2>
      <p className="text-sm text-gray-400 mt-2">
        No products in &quot;{categoryName}&quot; match the current filters.
      </p>
      <button
        onClick={onBrowseAll}
        className="mt-6 px-6 py-2.5 bg-pink-500 hover:bg-pink-600 text-white rounded-full text-xs font-bold transition-all shadow-md shadow-pink-100"
      >
        Clear Selection
      </button>
    </div>
  );
}

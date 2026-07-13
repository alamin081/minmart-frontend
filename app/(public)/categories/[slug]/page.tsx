/**
 * ============================================================
 * Category Detail Page — Sidebar layout with descendant products
 * Desktop: LEFT sidebar tree + RIGHT product grid
 * Mobile: Horizontal category chips + filter bar + product grid
 * ============================================================
 */
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Loader2, AlertCircle, SlidersHorizontal, X } from 'lucide-react';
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
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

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

  const activeCategory = useMemo(() => {
    if (!rootCategory) return undefined;
    if (!selectedCategoryId || selectedCategoryId === rootCategory.id) return rootCategory;
    const path = getCategoryPath([rootCategory], selectedCategoryId);
    return path[path.length - 1] || rootCategory;
  }, [rootCategory, selectedCategoryId]);

  // Active filter count for mobile badge
  const activeFilterCount = [minPriceParam, maxPriceParam, inStockParam].filter(Boolean).length;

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
    setMobileFiltersOpen(false);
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
    setMobileFiltersOpen(false);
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

      {/* ── Mobile: Category Chips (from CategorySidebar) ── */}
      <div className="lg:hidden mb-3">
        <CategorySidebar
          rootCategory={rootCategory}
          subcategoryTree={rootCategory.children || []}
          selectedCategoryId={selectedCategoryId || rootCategory.id}
          onCategorySelect={handleCategorySelect}
        />
      </div>

      <div className="flex gap-6">
        {/* ── Desktop: Left Sidebar Tree ── */}
        <div className="hidden lg:block">
          <CategorySidebar
            rootCategory={rootCategory}
            subcategoryTree={rootCategory.children || []}
            selectedCategoryId={selectedCategoryId || rootCategory.id}
            onCategorySelect={handleCategorySelect}
          />
        </div>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0">
          {/* Category Cover Banner */}
          {activeCategory?.banner_image && (
            <div className="w-full h-32 sm:h-40 md:h-48 rounded-2xl overflow-hidden mb-5 border border-gray-100 shadow-sm relative">
              <img
                src={activeCategory.banner_image}
                alt={activeCategory.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex flex-col justify-end p-4 sm:p-6">
                <h2 className="text-lg sm:text-xl md:text-2xl font-black text-white">{activeCategory.name}</h2>
                {activeCategory.description && (
                  <p className="text-[10px] sm:text-xs text-white/95 max-w-md mt-1 line-clamp-2 leading-relaxed">{activeCategory.description}</p>
                )}
              </div>
            </div>
          )}

          {/* Header: Title + Sort + Mobile Filter Button */}
          <div className="flex items-start sm:items-center justify-between gap-3 mb-3 px-1">
            <div className="min-w-0">
              {!activeCategory?.banner_image ? (
                <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 truncate">
                  {selectedCategoryName}
                </h1>
              ) : (
                <span className="text-xs font-bold text-gray-400">Products</span>
              )}
              {!showProductsSkeleton && (
                <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">
                  {meta.total} product{meta.total !== 1 ? 's' : ''} found
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              {/* Mobile Filter Toggle */}
              <button
                onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
                className="md:hidden flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors relative"
              >
                <SlidersHorizontal size={14} />
                <span className="hidden xs:inline">Filter</span>
                {activeFilterCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-pink-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Sort Dropdown */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-gray-400 font-medium hidden sm:inline">Sort:</span>
                <select
                  value={sortParam}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="text-xs border border-gray-200 rounded-lg px-2 sm:px-3 py-2 bg-white text-gray-700 font-semibold focus:outline-none focus:ring-2 focus:ring-pink-200"
                >
                  <option value="created_at-DESC">Newest</option>
                  <option value="price-ASC">Price: Low → High</option>
                  <option value="price-DESC">Price: High → Low</option>
                  <option value="name-ASC">Name: A → Z</option>
                  <option value="name-DESC">Name: Z → A</option>
                </select>
              </div>
            </div>
          </div>

          {/* ── Desktop: Horizontal Filter Panel ── */}
          <div className="hidden md:flex bg-gray-50 border border-gray-100 rounded-xl p-3 mb-4 flex-row gap-4 items-center justify-between">
            <form onSubmit={handlePriceSubmit} className="flex items-center gap-2">
              <span className="text-xs text-gray-500 font-semibold whitespace-nowrap">Price:</span>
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

            <div className="flex items-center gap-4">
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

          {/* ── Mobile: Filter Bottom Sheet ── */}
          {mobileFiltersOpen && (
            <div className="fixed inset-0 z-50 flex flex-col justify-end md:hidden">
              {/* Backdrop */}
              <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={() => setMobileFiltersOpen(false)}
              />
              {/* Sheet */}
              <div className="relative bg-white rounded-t-2xl shadow-2xl">
                {/* Handle */}
                <div className="sticky top-0 bg-white z-10 pt-3 pb-2 border-b border-gray-100 rounded-t-2xl">
                  <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-2" />
                  <div className="flex items-center justify-between px-4">
                    <h3 className="text-sm font-bold text-gray-900">Filters</h3>
                    <button
                      onClick={() => setMobileFiltersOpen(false)}
                      className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                <div className="p-4 space-y-5">
                  {/* Price Range */}
                  <form onSubmit={handlePriceSubmit}>
                    <p className="text-xs font-bold text-gray-700 mb-2">Price Range (৳)</p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={minPriceInput}
                        onChange={(e) => setMinPriceInput(e.target.value)}
                        className="flex-1 px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-300"
                      />
                      <span className="text-gray-400">—</span>
                      <input
                        type="number"
                        placeholder="Max"
                        value={maxPriceInput}
                        onChange={(e) => setMaxPriceInput(e.target.value)}
                        className="flex-1 px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-300"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full mt-3 py-2.5 text-sm bg-gray-950 text-white font-semibold rounded-lg hover:bg-gray-800 transition-colors"
                    >
                      Apply Price Filter
                    </button>
                  </form>

                  {/* Stock Toggle */}
                  <label className="flex items-center justify-between cursor-pointer select-none py-2">
                    <span className="text-sm text-gray-700 font-medium">Show In Stock Only</span>
                    <input
                      type="checkbox"
                      checked={inStockParam === 'true'}
                      onChange={(e) => handleStockToggle(e.target.checked)}
                      className="rounded border-gray-300 text-pink-500 focus:ring-pink-500 h-5 w-5"
                    />
                  </label>

                  {/* Clear */}
                  {(minPriceParam || maxPriceParam || inStockParam) && (
                    <button
                      onClick={handleClearFilters}
                      className="w-full py-2.5 text-sm font-semibold text-pink-600 border border-pink-200 rounded-lg hover:bg-pink-50 transition-colors"
                    >
                      Clear All Filters
                    </button>
                  )}
                </div>

                {/* Safe area padding for bottom-notch devices */}
                <div className="h-6" />
              </div>
            </div>
          )}

          {/* ── Active Filters Chips (mobile) ── */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mb-3 md:hidden px-1">
              {minPriceParam && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-pink-50 text-pink-700 rounded-full text-[11px] font-semibold">
                  Min: ৳{minPriceParam}
                  <button onClick={() => {
                    const nextParams = new URLSearchParams(searchParams.toString());
                    nextParams.delete('minPrice');
                    nextParams.set('page', '1');
                    router.replace(`/categories/${slug}?${nextParams.toString()}`, { scroll: false });
                  }} className="hover:text-pink-900"><X size={10} /></button>
                </span>
              )}
              {maxPriceParam && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-pink-50 text-pink-700 rounded-full text-[11px] font-semibold">
                  Max: ৳{maxPriceParam}
                  <button onClick={() => {
                    const nextParams = new URLSearchParams(searchParams.toString());
                    nextParams.delete('maxPrice');
                    nextParams.set('page', '1');
                    router.replace(`/categories/${slug}?${nextParams.toString()}`, { scroll: false });
                  }} className="hover:text-pink-900"><X size={10} /></button>
                </span>
              )}
              {inStockParam && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-50 text-green-700 rounded-full text-[11px] font-semibold">
                  In Stock
                  <button onClick={() => handleStockToggle(false)} className="hover:text-green-900"><X size={10} /></button>
                </span>
              )}
            </div>
          )}

          {/* Product Grid section */}
          {productsError ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
              <p className="text-sm text-red-500 font-semibold">Failed to fetch products for this selection.</p>
            </div>
          ) : showProductsSkeleton ? (
            <SkeletonGrid count={8} />
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
                {products.map((product: Product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {meta.totalPages > 1 && (
                <Pagination
                  currentPage={page}
                  totalPages={meta.totalPages}
                  onPageChange={handlePageChange}
                />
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

// ── Pagination (responsive, truncated for mobile) ─────────

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  // Build a smart page range that truncates middle pages on mobile
  const getVisiblePages = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | 'dots')[] = [];
    pages.push(1);

    if (currentPage > 3) {
      pages.push('dots');
    }

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) {
      pages.push('dots');
    }

    pages.push(totalPages);
    return pages;
  };

  return (
    <div className="flex items-center justify-center gap-1 sm:gap-1.5 mt-6 sm:mt-8 px-1">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-2.5 sm:px-3 py-1.5 rounded-lg border border-gray-200 text-[11px] sm:text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
      >
        ← <span className="hidden sm:inline">Prev</span>
      </button>

      <div className="flex items-center gap-0.5 sm:gap-1">
        {getVisiblePages().map((item, idx) =>
          item === 'dots' ? (
            <span key={`dots-${idx}`} className="px-1 text-gray-400 text-xs">…</span>
          ) : (
            <button
              key={item}
              onClick={() => onPageChange(item)}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                item === currentPage
                  ? 'bg-pink-500 text-white shadow-sm'
                  : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {item}
            </button>
          )
        )}
      </div>

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-2.5 sm:px-3 py-1.5 rounded-lg border border-gray-200 text-[11px] sm:text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
      >
        <span className="hidden sm:inline">Next</span> →
      </button>
    </div>
  );
}

// ── Skeletons ─────────────────────────────────────────

function SkeletonGrid({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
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
      <div className="h-4 bg-gray-100 rounded w-48 mb-4" />

      {/* Mobile chips skeleton */}
      <div className="lg:hidden flex gap-2 mb-4 overflow-hidden">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-7 bg-gray-100 rounded-full w-20 flex-shrink-0" />
        ))}
      </div>

      <div className="flex gap-6">
        {/* Sidebar Skeleton — desktop only */}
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
        <div className="flex-1 min-w-0">
          {/* Header Skeleton */}
          <div className="flex items-center justify-between mb-4">
            <div className="space-y-2">
              <div className="h-6 sm:h-7 bg-gray-100 rounded w-32" />
              <div className="h-3 bg-gray-100 rounded w-20" />
            </div>
            <div className="h-9 bg-gray-100 rounded w-28" />
          </div>

          {/* Filter Bar Skeleton — desktop only */}
          <div className="hidden md:block h-12 bg-gray-100 rounded-xl mb-4" />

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
    <div className="text-center py-12 sm:py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
      <div className="text-4xl sm:text-5xl mb-4">📦</div>
      <h2 className="text-lg sm:text-xl font-bold text-gray-800">No products found</h2>
      <p className="text-xs sm:text-sm text-gray-400 mt-2 px-4">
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

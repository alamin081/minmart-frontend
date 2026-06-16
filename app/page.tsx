/**
 * ============================================================
 * Home Page — Client-side category filtering
 * Single API call for products, client-side grouping by category
 * ============================================================
 */

'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Loader2, ChevronRight, ChevronLeft } from 'lucide-react';
import { productApi } from '@/lib/api';
import { categoryApi } from '@/lib/api/category.api';
import { StorefrontShell } from '@/components/layouts/StorefrontShell';
import { ProductCard } from '@/modules/products/components/ProductCard';
import { FeaturedCollections } from '@/components/shared/FeaturedCollections';
import { CategoryIcons } from '@/components/shared/CategoryIcons';
import { SubcategoryBar } from '@/components/navigation/SubcategoryBar';
import type { Product, Category } from '@/types/product.types';

export default function HomePage() {
  // ── Category state ──────────────────────────────────
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | undefined>(undefined);
  const [selectedSubId, setSelectedSubId] = useState<number | undefined>(undefined);
  const [categoryTree, setCategoryTree] = useState<Category[]>([]);
  const [catLoading, setCatLoading] = useState(true);

  // ── Products state ──────────────────────────────────
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [prodLoading, setProdLoading] = useState(true);

  // ── Fetch categories THEN products (sequential to avoid 429) ──
  useEffect(() => {
    let cancelled = false;

    const fetchWithRetry = async (fn: () => Promise<any>, retries = 3, delay = 1000): Promise<any> => {
      for (let i = 0; i < retries; i++) {
        try {
          return await fn();
        } catch (err: any) {
          const is429 = err?.status === 429 || err?.response?.status === 429;
          if (is429 && i < retries - 1) {
            await new Promise((r) => setTimeout(r, delay * (i + 1)));
          } else if (i === retries - 1) {
            throw err;
          }
        }
      }
    };

    (async () => {
      // 1. Fetch categories first
      try {
        const tree = await fetchWithRetry(() => categoryApi.getTree());
        if (!cancelled) setCategoryTree(Array.isArray(tree) ? tree : []);
      } catch { /* silent */ }
      if (!cancelled) setCatLoading(false);

      // 2. Small delay to avoid hitting throttler
      await new Promise((r) => setTimeout(r, 300));

      // 3. Fetch products
      try {
        const res = await fetchWithRetry(() => productApi.getAll({ limit: 100 }));
        const list = Array.isArray(res) ? res : (res.data || []);
        if (!cancelled) setAllProducts(list);
      } catch { /* silent */ }
      if (!cancelled) setProdLoading(false);
    })();

    return () => { cancelled = true; };
  }, []);

  // ── Derived data ────────────────────────────────────
  const rootCategories = useMemo(
    () => categoryTree.filter((c) => c.is_active !== false),
    [categoryTree]
  );

  const selectedCategory = useMemo(
    () => rootCategories.find((c) => c.id === selectedCategoryId),
    [rootCategories, selectedCategoryId]
  );

  const subcategories = useMemo(
    () => (selectedCategory?.children || []).filter((c) => c.is_active !== false),
    [selectedCategory]
  );

  // Effective filter
  const effectiveCategoryId = selectedSubId || selectedCategoryId;

  // Collect all descendant IDs for a category (to include subcategory products)
  const getCategoryIds = useCallback((catId: number): number[] => {
    const ids = [catId];
    const cat = rootCategories.find((c) => c.id === catId);
    if (cat?.children) {
      cat.children.forEach((child) => {
        ids.push(child.id);
        if (child.children) child.children.forEach((gc) => ids.push(gc.id));
      });
    }
    return ids;
  }, [rootCategories]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    if (!effectiveCategoryId) return allProducts;
    const ids = getCategoryIds(effectiveCategoryId);
    return allProducts.filter((p) => p.category_id && ids.includes(p.category_id));
  }, [allProducts, effectiveCategoryId, getCategoryIds]);

  // Products grouped by L1 category (for "All" homepage sections)
  const productsByCategory = useMemo(() => {
    const map = new Map<number, Product[]>();
    rootCategories.forEach((cat) => {
      const ids = getCategoryIds(cat.id);
      const catProducts = allProducts.filter((p) => p.category_id && ids.includes(p.category_id));
      if (catProducts.length > 0) map.set(cat.id, catProducts);
    });
    return map;
  }, [allProducts, rootCategories, getCategoryIds]);

  // ── Handlers ────────────────────────────────────────
  const handleCategorySelect = (id: number | undefined) => {
    setSelectedCategoryId(id);
    setSelectedSubId(undefined);
  };

  const isAllView = selectedCategoryId === undefined;

  return (
    <StorefrontShell
      selectedCategoryId={selectedCategoryId}
      onCategorySelect={handleCategorySelect}
      subcategorySlot={
        selectedCategory && subcategories.length > 0 ? (
          <SubcategoryBar
            parentCategory={selectedCategory}
            subcategories={subcategories}
            selectedSubId={selectedSubId}
            onSelect={setSelectedSubId}
          />
        ) : undefined
      }
    >
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-4">

        {isAllView ? (
          /* ─── ALL VIEW ─── */
          <>
            {/* Category Icons */}
            {!catLoading && rootCategories.length > 0 && (
              <CategoryIcons categories={rootCategories} onSelect={handleCategorySelect} />
            )}

            {/* Featured Collections */}
            <FeaturedCollections />

            {/* Category-wise product rows (client-side grouped, NO extra API calls) */}
            {rootCategories.map((cat) => {
              const catProducts = productsByCategory.get(cat.id);
              if (!catProducts || catProducts.length === 0) return null;
              return (
                <CategorySection
                  key={cat.id}
                  category={cat}
                  products={catProducts}
                  onSeeAll={() => handleCategorySelect(cat.id)}
                />
              );
            })}

            {/* All Products */}
            <section className="py-4">
              <h2 className="text-base font-bold text-gray-900 mb-3 px-1">All Products</h2>
              {prodLoading ? <SkeletonGrid count={12} /> : (
                <>
                  {allProducts.length === 0 ? (
                    <EmptyState message="No products available yet" />
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3">
                      {allProducts.map((p) => <ProductCard key={p.id} product={p} />)}
                    </div>
                  )}
                </>
              )}
            </section>
          </>
        ) : (
          /* ─── CATEGORY VIEW ─── */
          <section className="py-4">
            <div className="flex items-center justify-between mb-4 px-1">
              <div>
                <h1 className="text-lg font-bold text-gray-900">
                  {selectedCategory?.name || 'Products'}
                </h1>
                {!prodLoading && (
                  <p className="text-xs text-gray-400 mt-0.5">
                    {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
                  </p>
                )}
              </div>
            </div>

            {prodLoading ? <SkeletonGrid count={12} /> : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3">
                {filteredProducts.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            ) : (
              <EmptyState
                message={`No products in "${selectedCategory?.name}" yet`}
                actionLabel="Browse All Products"
                onAction={() => handleCategorySelect(undefined)}
              />
            )}
          </section>
        )}
      </div>
    </StorefrontShell>
  );
}

// ── Inline Category Section (no extra API calls) ──────

function CategorySection({ category, products, onSeeAll }: {
  category: Category; products: Product[]; onSeeAll: () => void;
}) {
  const scrollRef = useCallback((node: HTMLDivElement | null) => {
    // store ref for scroll
    if (node) (node as any).__scrollRef = node;
  }, []);

  return (
    <section className="py-3">
      <div className="flex items-center justify-between mb-2 px-1">
        <h2 className="text-sm font-bold text-gray-900">{category.name}</h2>
        <button onClick={onSeeAll} className="flex items-center gap-0.5 text-xs font-semibold text-pink-600 hover:text-pink-700 transition-colors">
          See All <ChevronRight size={14} />
        </button>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide snap-x">
        {products.slice(0, 12).map((p) => (
          <div key={p.id} className="snap-start flex-shrink-0 w-[140px] sm:w-[160px]">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}

// ── Skeleton Grid ─────────────────────────────────────

function SkeletonGrid({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border border-gray-100 bg-white animate-pulse overflow-hidden">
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
  );
}

// ── Empty State ───────────────────────────────────────

function EmptyState({ message, actionLabel, onAction }: {
  message: string; actionLabel?: string; onAction?: () => void;
}) {
  return (
    <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
      <div className="text-4xl mb-3">📦</div>
      <p className="text-sm text-gray-500 font-medium">{message}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-4 px-5 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-full text-xs font-bold transition-all shadow-sm"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

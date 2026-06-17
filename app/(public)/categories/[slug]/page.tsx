/**
 * ============================================================
 * Category Detail Page — Sidebar layout with descendant products
 * LEFT: Category tree sidebar (nested subcategories)
 * RIGHT: Product grid (filtered by selected category + descendants)
 * ============================================================
 */
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Loader2, ChevronRight, Home } from 'lucide-react';
import { productApi } from '@/lib/api';
import { categoryApi } from '@/lib/api/category.api';

import { CategorySidebar } from '@/components/navigation/CategorySidebar';
import { ProductCard } from '@/modules/products/components/ProductCard';
import {
  findCategoryBySlug,
  findCategoryInTree,
  getAllDescendantIds,
  getCategoryPath,
} from '@/utils/category-tree.utils';
import type { Product, Category } from '@/types/product.types';

export default function CategoryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = params?.slug as string;

  // ── State ───────────────────────────────────────────
  const [categoryTree, setCategoryTree] = useState<Category[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [treeLoading, setTreeLoading] = useState(true);
  const [prodLoading, setProdLoading] = useState(true);
  const [sortBy, setSortBy] = useState('');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('ASC');

  // ── Fetch category tree + all products ──────────────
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
      // 1. Fetch category tree
      try {
        const tree = await fetchWithRetry(() => categoryApi.getTree());
        if (!cancelled) setCategoryTree(Array.isArray(tree) ? tree : []);
      } catch { /* silent */ }
      if (!cancelled) setTreeLoading(false);

      // 2. Small delay to avoid 429
      await new Promise((r) => setTimeout(r, 300));

      // 3. Fetch all products (we filter client-side by descendant IDs)
      try {
        const res = await fetchWithRetry(() => productApi.getAll({ limit: 200 }));
        const list = Array.isArray(res) ? res : (res.data || []);
        if (!cancelled) setAllProducts(list);
      } catch { /* silent */ }
      if (!cancelled) setProdLoading(false);
    })();

    return () => { cancelled = true; };
  }, []);

  // ── Find the L1 root category by slug ───────────────
  const rootCategory = useMemo(
    () => findCategoryBySlug(categoryTree, slug),
    [categoryTree, slug]
  );

  // ── Selected category (from URL query param or root) ──
  const subParam = searchParams.get('sub');
  const selectedCategoryId = useMemo(() => {
    if (subParam && rootCategory) {
      const subId = parseInt(subParam, 10);
      // Verify this subcategory belongs to the root
      const found = findCategoryInTree([rootCategory], subId);
      if (found) return subId;
    }
    return rootCategory?.id ?? 0;
  }, [subParam, rootCategory]);

  // ── Selected category node ──────────────────────────
  const selectedCategory = useMemo(() => {
    if (!rootCategory) return undefined;
    if (selectedCategoryId === rootCategory.id) return rootCategory;
    return findCategoryInTree([rootCategory], selectedCategoryId);
  }, [rootCategory, selectedCategoryId]);

  // ── Breadcrumb path ─────────────────────────────────
  const breadcrumbPath = useMemo(() => {
    if (!rootCategory || !selectedCategoryId) return [];
    return getCategoryPath([rootCategory], selectedCategoryId);
  }, [rootCategory, selectedCategoryId]);

  // ── Filtered products ───────────────────────────────
  const filteredProducts = useMemo(() => {
    if (!selectedCategory) return [];
    const ids = getAllDescendantIds(selectedCategory);
    let products = allProducts.filter(
      (p) => p.category_id && ids.includes(p.category_id)
    );

    // Client-side sorting
    if (sortBy === 'price') {
      products = [...products].sort((a, b) => {
        const pa = Number(a.price || 0);
        const pb = Number(b.price || 0);
        return sortOrder === 'ASC' ? pa - pb : pb - pa;
      });
    } else if (sortBy === 'created_at') {
      products = [...products].sort((a, b) => {
        const da = new Date(a.created_at).getTime();
        const db = new Date(b.created_at).getTime();
        return sortOrder === 'DESC' ? db - da : da - db;
      });
    } else if (sortBy === 'name') {
      products = [...products].sort((a, b) =>
        sortOrder === 'ASC'
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name)
      );
    }

    return products;
  }, [selectedCategory, allProducts, sortBy, sortOrder]);

  // ── Handlers ────────────────────────────────────────
  const handleCategorySelect = useCallback(
    (categoryId: number) => {
      if (!rootCategory) return;
      if (categoryId === rootCategory.id) {
        // Clear sub param — show all under root
        router.replace(`/categories/${slug}`, { scroll: false });
      } else {
        router.replace(`/categories/${slug}?sub=${categoryId}`, {
          scroll: false,
        });
      }
    },
    [rootCategory, slug, router]
  );

  // ── Loading state ───────────────────────────────────
  if (treeLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 size={24} className="animate-spin text-pink-500" />
      </div>
    );
  }

  // ── Category not found ──────────────────────────────
  if (!rootCategory) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">🔍</div>
        <h2 className="text-xl font-bold text-gray-800">
          Category Not Found
        </h2>
        <p className="text-sm text-gray-400 mt-2">
          This category does not exist or has been removed.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block px-6 py-2.5 bg-pink-500 hover:bg-pink-600 text-white rounded-full text-xs font-bold transition-all shadow-md shadow-pink-100"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const categoryName = selectedCategory?.name || rootCategory.name;

  return (
    <>
      <div className="max-w-[1440px] mx-auto px-3 sm:px-4 py-4">
        {/* ── Breadcrumb ─────────────────────────────── */}
        <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-4 px-1 flex-wrap">
          <Link
            href="/"
            className="flex items-center gap-1 hover:text-pink-500 transition-colors"
          >
            <Home size={12} /> Home
          </Link>
          {breadcrumbPath.map((cat, idx) => {
            const isLast = idx === breadcrumbPath.length - 1;
            return (
              <span key={cat.id} className="flex items-center gap-1.5">
                <ChevronRight size={12} />
                {isLast ? (
                  <span className="text-gray-700 font-medium">
                    {cat.name}
                  </span>
                ) : (
                  <button
                    onClick={() => handleCategorySelect(cat.id)}
                    className="hover:text-pink-500 transition-colors"
                  >
                    {cat.name}
                  </button>
                )}
              </span>
            );
          })}
        </nav>

        {/* ── Sidebar + Main Content ─────────────────── */}
        <div className="flex gap-6">
          {/* Left Sidebar */}
          <CategorySidebar
            rootCategory={rootCategory}
            selectedCategoryId={selectedCategoryId}
            onCategorySelect={handleCategorySelect}
          />

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Header + Sort */}
            <div className="flex items-center justify-between mb-4 px-1">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                  {categoryName}
                </h1>
                {!prodLoading && (
                  <p className="text-xs text-gray-400 mt-1">
                    {filteredProducts.length} product
                    {filteredProducts.length !== 1 ? 's' : ''} found
                  </p>
                )}
              </div>
              <select
                value={sortBy ? `${sortBy}-${sortOrder}` : ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) {
                    setSortBy('');
                    return;
                  }
                  const [field, order] = val.split('-');
                  setSortBy(field);
                  setSortOrder(order as 'ASC' | 'DESC');
                }}
                className="text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-pink-200"
              >
                <option value="">Relevance</option>
                <option value="price-ASC">Price: Low → High</option>
                <option value="price-DESC">Price: High → Low</option>
                <option value="name-ASC">Name: A → Z</option>
                <option value="created_at-DESC">Newest First</option>
              </select>
            </div>

            {/* Product Grid */}
            {prodLoading ? (
              <SkeletonGrid count={12} />
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <EmptyState
                categoryName={categoryName}
                onBrowseAll={() => handleCategorySelect(rootCategory.id)}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// ── Skeleton Grid ─────────────────────────────────────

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
        No products in &quot;{categoryName}&quot; yet.
      </p>
      <button
        onClick={onBrowseAll}
        className="mt-6 px-6 py-2.5 bg-pink-500 hover:bg-pink-600 text-white rounded-full text-xs font-bold transition-all shadow-md shadow-pink-100"
      >
        Browse All in Category
      </button>
    </div>
  );
}

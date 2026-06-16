/**
 * Category Detail Page — Products filtered by category slug
 * Responsive grid + subcategory pills + sort + Load More
 */
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Loader2, ChevronRight, Home } from 'lucide-react';
import { categoryApi, productApi } from '@/lib/api';
import { StorefrontShell } from '@/components/layouts/StorefrontShell';
import { ProductCard } from '@/modules/products/components/ProductCard';
import type { Product, Category } from '@/types/product.types';

export default function CategoryDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [category, setCategory] = useState<Category | null>(null);
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [prodLoading, setProdLoading] = useState(true);
  const [selectedSubId, setSelectedSubId] = useState<number | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sortBy, setSortBy] = useState('');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('ASC');

  // Fetch category by slug
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const cats = await categoryApi.getAll();
        const list = Array.isArray(cats) ? cats : (cats.data || []);
        if (!cancelled) {
          setAllCategories(list);
          const found = list.find((c: any) => c.slug === slug);
          setCategory(found || null);
        }
      } catch { /* silent */ }
      finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [slug]);

  // Subcategories
  const subcategories = useMemo(
    () => allCategories.filter((c) => c.parent_id === category?.id && c.is_active !== false),
    [allCategories, category]
  );

  const effectiveCategoryId = selectedSubId || category?.id;

  // Fetch products
  useEffect(() => {
    if (!effectiveCategoryId) return;
    let cancelled = false;
    setProdLoading(true);
    setPage(1);
    setHasMore(true);

    (async () => {
      try {
        const params: any = { category_id: effectiveCategoryId, page: 1, limit: 24, status: 'ACTIVE' };
        if (sortBy) { params.sortBy = sortBy; params.sortOrder = sortOrder; }

        const res = await productApi.getAll(params);
        const list = Array.isArray(res) ? res : (res.data || []);
        const meta = (res as any).meta;
        if (!cancelled) {
          setProducts(list);
          setHasMore(meta ? meta.page < meta.totalPages : list.length >= 24);
        }
      } catch { /* silent */ }
      finally { if (!cancelled) setProdLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [effectiveCategoryId, sortBy, sortOrder]);

  // Load more
  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore || !effectiveCategoryId) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    try {
      const params: any = { category_id: effectiveCategoryId, page: nextPage, limit: 24, status: 'ACTIVE' };
      if (sortBy) { params.sortBy = sortBy; params.sortOrder = sortOrder; }
      const res = await productApi.getAll(params);
      const list = Array.isArray(res) ? res : (res.data || []);
      const meta = (res as any).meta;
      setProducts((prev) => [...prev, ...list]);
      setPage(nextPage);
      setHasMore(meta ? meta.page < meta.totalPages : list.length >= 24);
    } catch { /* silent */ }
    finally { setLoadingMore(false); }
  }, [page, loadingMore, hasMore, effectiveCategoryId, sortBy, sortOrder]);

  const categoryName = category?.name || slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  if (loading) {
    return (
      <StorefrontShell showCategoryBar={false}>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 size={24} className="animate-spin text-pink-500" />
        </div>
      </StorefrontShell>
    );
  }

  return (
    <StorefrontShell showCategoryBar={false}>
      <div className="max-w-[1440px] mx-auto px-3 sm:px-4 py-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-4 px-1">
          <Link href="/" className="flex items-center gap-1 hover:text-pink-500 transition-colors">
            <Home size={12} /> Home
          </Link>
          <ChevronRight size={12} />
          <span className="text-gray-700 font-medium">{categoryName}</span>
        </nav>

        {/* Header + Sort */}
        <div className="flex items-center justify-between mb-4 px-1">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{categoryName}</h1>
            {category?.description && (
              <p className="text-sm text-gray-400 mt-1 max-w-xl">{category.description}</p>
            )}
            {!prodLoading && (
              <p className="text-xs text-gray-400 mt-1">{products.length} product{products.length !== 1 ? 's' : ''}</p>
            )}
          </div>
          <select
            value={sortBy ? `${sortBy}-${sortOrder}` : ''}
            onChange={(e) => {
              const val = e.target.value;
              if (!val) { setSortBy(''); return; }
              const [field, order] = val.split('-');
              setSortBy(field);
              setSortOrder(order as 'ASC' | 'DESC');
            }}
            className="text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-pink-200"
          >
            <option value="">Relevance</option>
            <option value="price-ASC">Price: Low → High</option>
            <option value="price-DESC">Price: High → Low</option>
            <option value="created_at-DESC">Newest First</option>
          </select>
        </div>

        {/* Subcategory pills */}
        {subcategories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide mb-5 px-1 pb-1">
            <button
              onClick={() => setSelectedSubId(undefined)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                !selectedSubId
                  ? 'bg-pink-500 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-pink-50 hover:text-pink-600'
              }`}
            >
              All {categoryName}
            </button>
            {subcategories.map((sub) => (
              <button
                key={sub.id}
                onClick={() => setSelectedSubId(sub.id)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  selectedSubId === sub.id
                    ? 'bg-pink-500 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-pink-50 hover:text-pink-600'
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        )}

        {/* Products grid */}
        {!category ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="text-5xl mb-4">🔍</div>
            <h2 className="text-xl font-bold text-gray-800">Category Not Found</h2>
            <p className="text-sm text-gray-400 mt-2">This category does not exist or has been removed.</p>
            <Link href="/" className="mt-6 inline-block px-6 py-2.5 bg-pink-500 hover:bg-pink-600 text-white rounded-full text-xs font-bold transition-all shadow-md shadow-pink-100">
              Back to Home
            </Link>
          </div>
        ) : prodLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-gray-100 bg-white animate-pulse overflow-hidden">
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
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="text-5xl mb-4">📦</div>
            <h2 className="text-xl font-bold text-gray-800">No products found</h2>
            <p className="text-sm text-gray-400 mt-2">No products in &quot;{categoryName}&quot; yet.</p>
            <Link href="/" className="mt-6 inline-block px-6 py-2.5 bg-pink-500 hover:bg-pink-600 text-white rounded-full text-xs font-bold transition-all shadow-md shadow-pink-100">
              Back to Home
            </Link>
          </div>
        )}

        {/* Load More */}
        {hasMore && products.length > 0 && (
          <div className="flex justify-center mt-6 mb-4">
            <button
              onClick={loadMore}
              disabled={loadingMore}
              className="px-6 py-2.5 bg-white border border-gray-200 rounded-full text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm disabled:opacity-60"
            >
              {loadingMore ? (
                <span className="flex items-center gap-2">
                  <Loader2 size={14} className="animate-spin" /> Loading...
                </span>
              ) : (
                'Load More Products'
              )}
            </button>
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}

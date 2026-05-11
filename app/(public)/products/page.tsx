'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { productApi } from '@/lib/api/product.api';
import { categoryApi } from '@/lib/api/category.api';
import type { Product, Category, ProductFilterQuery } from '@/types/product.types';
import { getStockStatus, getAvailableStock, getDiscountPercent } from '@/types/product.types';
import { Search, SlidersHorizontal, Grid3X3, List, Star, ChevronLeft, ChevronRight, X, ShoppingCart, Heart, Eye } from 'lucide-react';

// ─── Stock Badge ─────────────────────────────────────────
function StockBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; text: string; label: string }> = {
    IN_STOCK:     { bg: 'bg-emerald-50', text: 'text-emerald-700', label: 'In Stock' },
    LOW_STOCK:    { bg: 'bg-amber-50',   text: 'text-amber-700',   label: 'Low Stock' },
    OUT_OF_STOCK: { bg: 'bg-red-50',     text: 'text-red-700',     label: 'Out of Stock' },
  };
  const s = map[status] || map.OUT_OF_STOCK;
  return <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${s.bg} ${s.text}`}>{s.label}</span>;
}

// ─── Star Rating ─────────────────────────────────────────
function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={12} className={i <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'} />
      ))}
      <span className="text-[11px] text-gray-400 ml-0.5">({count})</span>
    </div>
  );
}

// ─── Product Card ────────────────────────────────────────
function ProductCard({ product }: { product: Product }) {
  const stock = getStockStatus(product.inventory);
  const discount = getDiscountPercent(product.price, product.discount_price ?? undefined);
  const imgSrc = product.images?.[0]?.image_url || '/placeholder-product.png';

  return (
    <Link href={`/products/${product.id}`} className="group">
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-gray-200/60 hover:-translate-y-1">
        {/* Image */}
        <div className="relative aspect-square bg-gray-50 overflow-hidden">
          <div className="w-full h-full flex items-center justify-center text-gray-300 text-5xl font-light">
            📦
          </div>
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {discount > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">-{discount}%</span>
            )}
            {product.is_featured && (
              <span className="bg-gradient-to-r from-violet-500 to-purple-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Featured</span>
            )}
          </div>
          <div className="absolute top-3 right-3">
            <StockBadge status={stock} />
          </div>
          {/* Hover Actions */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-all duration-300 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
            <button className="w-9 h-9 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-colors" onClick={(e) => e.preventDefault()}>
              <ShoppingCart size={15} />
            </button>
            <button className="w-9 h-9 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-rose-500 hover:text-white transition-colors" onClick={(e) => e.preventDefault()}>
              <Heart size={15} />
            </button>
            <button className="w-9 h-9 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-blue-500 hover:text-white transition-colors">
              <Eye size={15} />
            </button>
          </div>
        </div>
        {/* Info */}
        <div className="p-4">
          {product.category && (
            <span className="text-[10px] font-medium text-emerald-600 uppercase tracking-wider">{product.category.name}</span>
          )}
          <h3 className="text-sm font-semibold text-gray-800 mt-1 line-clamp-2 group-hover:text-emerald-600 transition-colors">{product.name}</h3>
          <StarRating rating={product.average_rating} count={product.total_reviews} />
          <div className="flex items-baseline gap-2 mt-2">
            {product.discount_price ? (
              <>
                <span className="text-lg font-bold text-emerald-600">৳{Number(product.discount_price).toLocaleString()}</span>
                <span className="text-sm text-gray-400 line-through">৳{Number(product.price).toLocaleString()}</span>
              </>
            ) : (
              <span className="text-lg font-bold text-gray-800">৳{Number(product.price).toLocaleString()}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

// ─── Skeleton Card ───────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
      <div className="aspect-square bg-gray-100" />
      <div className="p-4 space-y-3">
        <div className="h-3 bg-gray-100 rounded w-16" />
        <div className="h-4 bg-gray-100 rounded w-3/4" />
        <div className="h-3 bg-gray-100 rounded w-24" />
        <div className="h-5 bg-gray-100 rounded w-20" />
      </div>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────
export default function ProductsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);

  // Filters from URL
  const page = Number(searchParams.get('page')) || 1;
  const search = searchParams.get('search') || '';
  const categoryId = searchParams.get('category_id') || '';
  const minPrice = searchParams.get('min_price') || '';
  const maxPrice = searchParams.get('max_price') || '';
  const sortBy = searchParams.get('sortBy') || 'created_at';
  const sortOrder = searchParams.get('sortOrder') || 'DESC';
  const inStock = searchParams.get('in_stock') || '';
  const isFeatured = searchParams.get('is_featured') || '';

  const [searchInput, setSearchInput] = useState(search);

  const updateParams = useCallback((updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) params.set(k, v);
      else params.delete(k);
    });
    if (!updates.page) params.set('page', '1');
    router.push(`/products?${params.toString()}`);
  }, [searchParams, router]);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params: ProductFilterQuery = { page, limit: 20, sortBy, sortOrder: sortOrder as 'ASC' | 'DESC' };
        if (search) params.search = search;
        if (categoryId) params.category_id = Number(categoryId);
        if (minPrice) params.min_price = Number(minPrice);
        if (maxPrice) params.max_price = Number(maxPrice);
        if (inStock) params.in_stock = inStock;
        if (isFeatured) params.is_featured = isFeatured;

        const result = await productApi.getAll(params);
        setProducts(result.data || []);
        if (result.meta) {
          setTotalPages(result.meta.totalPages || 1);
          setTotal(result.meta.total || 0);
        }
      } catch (err) {
        console.error('Failed to fetch products', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [page, search, categoryId, minPrice, maxPrice, sortBy, sortOrder, inStock, isFeatured]);

  // Fetch categories
  useEffect(() => {
    categoryApi.getTree().then(setCategories).catch(console.error);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ search: searchInput });
  };

  const clearFilters = () => {
    router.push('/products');
    setSearchInput('');
  };

  const hasActiveFilters = search || categoryId || minPrice || maxPrice || inStock || isFeatured;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 text-white">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <h1 className="text-3xl font-bold">Shop Products</h1>
          <p className="text-emerald-100 mt-1">Discover quality products at the best prices</p>
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mt-6 max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products by name, SKU, description..."
                className="w-full pl-12 pr-24 py-3.5 rounded-xl text-gray-800 bg-white shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-300"
              />
              <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-emerald-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors">
                Search
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:border-emerald-300 transition-colors">
              <SlidersHorizontal size={16} /> Filters
              {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
            </button>
            <span className="text-sm text-gray-500">{total} products found</span>
          </div>
          <div className="flex items-center gap-3">
            {/* Sort */}
            <select
              value={`${sortBy}:${sortOrder}`}
              onChange={(e) => {
                const [sb, so] = e.target.value.split(':');
                updateParams({ sortBy: sb, sortOrder: so, page: String(page) });
              }}
              className="px-3 py-2.5 bg-white rounded-xl border border-gray-200 text-sm text-gray-700 focus:outline-none focus:border-emerald-300"
            >
              <option value="created_at:DESC">Newest First</option>
              <option value="price:ASC">Price: Low → High</option>
              <option value="price:DESC">Price: High → Low</option>
              <option value="average_rating:DESC">Top Rated</option>
              <option value="name:ASC">Name: A → Z</option>
            </select>
            {/* View Toggle */}
            <div className="flex bg-white rounded-xl border border-gray-200 overflow-hidden">
              <button onClick={() => setViewMode('grid')} className={`p-2.5 ${viewMode === 'grid' ? 'bg-emerald-50 text-emerald-600' : 'text-gray-400'}`}>
                <Grid3X3 size={16} />
              </button>
              <button onClick={() => setViewMode('list')} className={`p-2.5 ${viewMode === 'list' ? 'bg-emerald-50 text-emerald-600' : 'text-gray-400'}`}>
                <List size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Sidebar Filters */}
          {showFilters && (
            <aside className="w-64 flex-shrink-0">
              <div className="bg-white rounded-2xl border border-gray-100 p-5 sticky top-4 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-800">Filters</h3>
                  {hasActiveFilters && (
                    <button onClick={clearFilters} className="text-xs text-emerald-600 hover:underline flex items-center gap-1">
                      <X size={12} /> Clear all
                    </button>
                  )}
                </div>
                {/* Categories */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Category</h4>
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {categories.map((cat) => (
                      <button key={cat.id} onClick={() => updateParams({ category_id: categoryId === String(cat.id) ? '' : String(cat.id) })}
                        className={`block w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors ${categoryId === String(cat.id) ? 'bg-emerald-50 text-emerald-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Price Range */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Price Range</h4>
                  <div className="flex gap-2">
                    <input type="number" placeholder="Min" value={minPrice} onChange={(e) => updateParams({ min_price: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-300" />
                    <input type="number" placeholder="Max" value={maxPrice} onChange={(e) => updateParams({ max_price: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-300" />
                  </div>
                </div>
                {/* Stock */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Availability</h4>
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input type="checkbox" checked={inStock === 'true'} onChange={(e) => updateParams({ in_stock: e.target.checked ? 'true' : '' })}
                      className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                    In Stock Only
                  </label>
                </div>
                {/* Featured */}
                <div>
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input type="checkbox" checked={isFeatured === 'true'} onChange={(e) => updateParams({ is_featured: e.target.checked ? 'true' : '' })}
                      className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                    Featured Only
                  </label>
                </div>
              </div>
            </aside>
          )}

          {/* Product Grid */}
          <div className="flex-1">
            {loading ? (
              <div className={`grid gap-5 ${viewMode === 'grid' ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1'}`}>
                {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-lg font-semibold text-gray-700">No products found</h3>
                <p className="text-sm text-gray-400 mt-1">Try adjusting your filters or search terms</p>
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="mt-4 px-5 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className={`grid gap-5 ${viewMode === 'grid' ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1'}`}>
                {products.map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button onClick={() => updateParams({ page: String(page - 1) })} disabled={page <= 1}
                  className="p-2.5 rounded-xl bg-white border border-gray-200 text-gray-600 hover:border-emerald-300 disabled:opacity-40 disabled:cursor-not-allowed">
                  <ChevronLeft size={18} />
                </button>
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                  const p = i + 1;
                  return (
                    <button key={p} onClick={() => updateParams({ page: String(p) })}
                      className={`w-10 h-10 rounded-xl text-sm font-medium transition-colors ${p === page ? 'bg-emerald-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-emerald-300'}`}>
                      {p}
                    </button>
                  );
                })}
                {totalPages > 7 && <span className="text-gray-400">...</span>}
                <button onClick={() => updateParams({ page: String(page + 1) })} disabled={page >= totalPages}
                  className="p-2.5 rounded-xl bg-white border border-gray-200 text-gray-600 hover:border-emerald-300 disabled:opacity-40 disabled:cursor-not-allowed">
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

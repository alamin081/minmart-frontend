/**
 * CollectionProductManager — Add/remove/reorder products in manual collections
 *
 * Features: search to add, remove, reorder with arrow buttons, display order
 */
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Search, Plus, Trash2, ChevronUp, ChevronDown, Package, Loader2 } from 'lucide-react';
import { productApi } from '@/lib/api/product.api';
import { collectionApi } from '@/lib/api/collection.api';
import { categoryApi } from '@/lib/api/category.api';
import { useDebounce } from '@/hooks/use-debounce';

interface CollectionProductManagerProps {
  collectionId: number;
  products: { product_id: number; display_order: number; product: any }[];
  onUpdate: () => void;
}

export function CollectionProductManager({
  collectionId,
  products: initialProducts,
  onUpdate,
}: CollectionProductManagerProps) {
  const [products, setProducts] = useState(initialProducts);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');

  const debouncedSearch = useDebounce(searchQuery, 300);

  // Load categories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const data = await categoryApi.getAll();
        setCategories(data || []);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    fetchCats();
  }, []);

  // Fetch search results on search query or category change
  useEffect(() => {
    let active = true;
    const performSearch = async () => {
      if (!debouncedSearch.trim() && !selectedCategoryId) {
        setSearchResults([]);
        return;
      }
      setSearching(true);
      try {
        const params: any = { limit: 20 };
        if (debouncedSearch.trim()) {
          params.search = debouncedSearch;
        }
        if (selectedCategoryId) {
          params.category_id = Number(selectedCategoryId);
        }
        const data = await productApi.getAll(params);
        if (!active) return;
        const results = data.data || [];
        const existingIds = new Set(products.map((p) => p.product?.id || p.product_id));
        setSearchResults(results.filter((r: any) => !existingIds.has(r.id)));
      } catch (err) {
        if (active) setSearchResults([]);
      } finally {
        if (active) setSearching(false);
      }
    };

    performSearch();
    return () => {
      active = false;
    };
  }, [debouncedSearch, selectedCategoryId]);

  const addProduct = async (product: any) => {
    setActionLoading(product.id);
    try {
      await collectionApi.addProducts(collectionId, [product.id]);
      const newItem = {
        product_id: product.id,
        display_order: products.length,
        product,
      };
      setProducts((prev) => [...prev, newItem]);
      setSearchResults((prev) => prev.filter((r) => r.id !== product.id));
      onUpdate();
    } catch (err) {
      console.error('Failed to add product:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const removeProduct = async (productId: number) => {
    setActionLoading(productId);
    try {
      await collectionApi.removeProduct(collectionId, productId);
      setProducts((prev) => prev.filter((p) => (p.product?.id || p.product_id) !== productId));
      onUpdate();
    } catch (err) {
      console.error('Failed to remove product:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const moveProduct = async (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= products.length) return;

    const updated = [...products];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    // Update display orders
    updated.forEach((p, i) => (p.display_order = i));
    setProducts(updated);

    try {
      await collectionApi.reorderProducts(
        collectionId,
        updated.map((p, i) => ({
          product_id: p.product?.id || p.product_id,
          display_order: i,
        })),
      );
    } catch {
      // Revert on error
      setProducts(initialProducts);
    }
  };

  return (
    <div className="space-y-4">
      {/* Search to add */}
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">
          Add Products
        </label>
        <div className="flex gap-3">
          <select
            value={selectedCategoryId}
            onChange={(e) => {
              setSelectedCategoryId(e.target.value);
              if (!searchQuery.trim() && !e.target.value) {
                setSearchResults([]);
              }
            }}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-violet-400 focus:ring-1 focus:ring-violet-400/30 transition-all cursor-pointer min-w-[160px]"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (!e.target.value.trim() && !selectedCategoryId) {
                  setSearchResults([]);
                }
              }}
              placeholder="Search products to add..."
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-400 focus:ring-1 focus:ring-violet-400/30 transition-all"
            />
          </div>
        </div>

        {/* Search results dropdown */}
        {(searchResults.length > 0 || searching || (searchQuery.trim() || selectedCategoryId)) && (
          <div className="mt-1 border border-gray-200 rounded-lg bg-white shadow-lg max-h-60 overflow-y-auto">
            {searching ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="animate-spin text-gray-400" size={16} />
                <span className="text-xs text-gray-400 ml-2">Searching...</span>
              </div>
            ) : searchResults.length === 0 && (searchQuery.trim() || selectedCategoryId) ? (
              <div className="flex flex-col items-center justify-center py-6">
                <Package className="text-gray-300 mb-2" size={24} />
                <p className="text-sm font-semibold text-gray-500">No results found</p>
                <p className="text-xs text-gray-400 mt-1">Try adjusting your search or category filter.</p>
              </div>
            ) : (
              searchResults.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                      {product.images?.[0] ? (
                        <img
                          src={product.images[0].image_url ? product.images[0].image_url : `${process.env.NEXT_PUBLIC_API_URL || '/api/v1'}/product-images/file/${product.images[0].id}`}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="text-gray-300" size={12} />
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800 truncate max-w-[200px]">{product.name}</p>
                      <p className="text-[10px] text-gray-400">৳{product.price || (product.variants?.[0]?.price)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addProduct(product)}
                    disabled={actionLoading === product.id}
                    className="flex items-center gap-1 px-2.5 py-1 bg-violet-50 text-violet-700 rounded-lg text-xs font-semibold hover:bg-violet-100 disabled:opacity-50 transition-colors"
                  >
                    {actionLoading === product.id ? (
                      <Loader2 className="animate-spin" size={12} />
                    ) : (
                      <Plus size={12} />
                    )}
                    Add
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Product list */}
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">
          Collection Products ({products.length})
        </label>
        {products.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-gray-200 rounded-xl">
            <Package className="mx-auto text-gray-200 mb-2" size={32} />
            <p className="text-xs text-gray-400">No products in this collection yet</p>
            <p className="text-[10px] text-gray-300 mt-1">Search above to add products</p>
          </div>
        ) : (
          <div className="space-y-1">
            {[...products]
              .sort((a, b) => a.display_order - b.display_order)
              .map((item, index) => {
                const product = item.product;
                const productId = product?.id || item.product_id;

                return (
                  <div
                    key={productId}
                    className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-100 rounded-xl hover:border-violet-200 transition-colors group"
                  >
                    {/* Order number */}
                    <span className="text-[10px] font-bold text-gray-300 w-5 text-center flex-shrink-0">
                      {index + 1}
                    </span>

                    {/* Image */}
                    <div className="w-9 h-9 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                      {product?.images?.[0] ? (
                        <img
                          src={product.images[0].image_url ? product.images[0].image_url : `${process.env.NEXT_PUBLIC_API_URL || '/api/v1'}/product-images/file/${product.images[0].id}`}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="text-gray-300" size={12} />
                        </div>
                      )}
                    </div>

                    {/* Name */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {product?.name || `Product #${productId}`}
                      </p>
                      <p className="text-[10px] text-gray-400">৳{product?.price || product?.variants?.[0]?.price || 0}</p>
                    </div>

                    {/* Reorder buttons */}
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => moveProduct(index, 'up')}
                        disabled={index === 0}
                        className="p-1 rounded hover:bg-gray-100 text-gray-400 disabled:opacity-20 transition-colors"
                      >
                        <ChevronUp size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveProduct(index, 'down')}
                        disabled={index === products.length - 1}
                        className="p-1 rounded hover:bg-gray-100 text-gray-400 disabled:opacity-20 transition-colors"
                      >
                        <ChevronDown size={14} />
                      </button>
                    </div>

                    {/* Remove */}
                    <button
                      type="button"
                      onClick={() => removeProduct(productId)}
                      disabled={actionLoading === productId}
                      className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 disabled:opacity-50 transition-all"
                    >
                      {actionLoading === productId ? (
                        <Loader2 className="animate-spin" size={14} />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}

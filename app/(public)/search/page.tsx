'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import apiClient from '@/lib/api/client';
import { productApi } from '@/lib/api';
import { ProductCard } from '@/modules/products/components/ProductCard';
import { useDebounce } from '@/hooks/use-debounce';
import type { Product } from '@/types/product.types';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const debouncedQuery = useDebounce(query.trim(), 300);

  // Redis-backed search suggestions (cached 2 min in TanStack Query + 5 min in Redis B)
  const { data: suggestions = [] } = useQuery<string[]>({
    queryKey: ['search', 'suggestions', debouncedQuery],
    queryFn: async () => {
      const res = await apiClient.get('/search/suggestions', {
        params: { q: debouncedQuery, limit: 8 },
      });
      const data = res.data?.data ?? res.data;
      return Array.isArray(data) ? data : [];
    },
    enabled: debouncedQuery.length >= 2 && debouncedQuery !== submittedQuery,
    staleTime: 2 * 60_000,
  });

  const activeSearch = submittedQuery || debouncedQuery;

  const { data: results = [], isFetching: loading } = useQuery<Product[]>({
    queryKey: ['search', 'results', activeSearch],
    queryFn: async () => {
      const data = await productApi.getAll({ search: activeSearch });
      return Array.isArray(data) ? data : data.data || [];
    },
    enabled: activeSearch.length >= 2,
    staleTime: 60_000,
  });

  const handleSearch = () => {
    const trimmed = query.trim();
    if (trimmed.length >= 2) {
      setSubmittedQuery(trimmed);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Search Products</h1>
      <div className="relative mb-8">
        <div className="flex gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (submittedQuery && e.target.value.trim() !== submittedQuery) {
                setSubmittedQuery('');
              }
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search for products..."
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSearch}
            disabled={loading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>

        {suggestions.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {suggestions.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setQuery(term);
                  setSubmittedQuery(term);
                }}
                className="px-3 py-1.5 text-xs font-medium bg-gray-100 hover:bg-emerald-50 hover:text-emerald-700 text-gray-700 rounded-full transition-colors cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        )}
      </div>

      {results.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : activeSearch.length >= 2 && !loading ? (
        <p className="text-gray-500 text-center py-12">No products found for &quot;{activeSearch}&quot;</p>
      ) : null}
    </div>
  );
}

/**
 * Collections Listing Page — /collections
 * Grid of all active collections
 */
'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, Package, Sparkles, LayoutGrid, SlidersHorizontal } from 'lucide-react';
import { useCollections } from '@/hooks/use-collections';

export default function CollectionsPage() {
  const { data: collections = [], isLoading: loading, error } = useCollections();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'' | 'manual' | 'auto'>('');

  const filtered = useMemo(() => {
    return collections
      .filter((c) => c.is_active)
      .filter((c) => !search || c.name.toLowerCase().includes(search.toLowerCase()))
      .filter((c) => !typeFilter || c.type === typeFilter)
      .sort((a, b) => a.display_order - b.display_order);
  }, [collections, search, typeFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-gray-400 mb-6">
          <Link href="/" className="hover:text-violet-600 transition-colors">Home</Link>
          <span>/</span>
          <span className="text-gray-700 font-medium">Collections</span>
        </nav>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-200">
              <LayoutGrid className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Collections</h1>
              <p className="text-sm text-gray-400">Browse curated product collections</p>
            </div>
          </div>
        </div>

        {/* Search + Filter */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search collections..."
              className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-violet-300 focus:ring-2 focus:ring-violet-100 transition-all placeholder:text-gray-300"
            />
          </div>
          <div className="relative">
            <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as '' | 'manual' | 'auto')}
              className="pl-8 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-violet-300 appearance-none cursor-pointer"
            >
              <option value="">All Types</option>
              <option value="manual">Curated</option>
              <option value="auto">Auto</option>
            </select>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-gray-100 bg-white animate-pulse overflow-hidden">
                <div className="h-44 bg-gray-100" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-gray-100 rounded-lg w-2/3" />
                  <div className="h-3 bg-gray-100 rounded-lg w-full" />
                  <div className="h-10 bg-gray-100 rounded-xl w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <p className="text-sm text-red-500">{error?.message || 'Failed to load'}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-violet-50 flex items-center justify-center">
              <Sparkles className="text-violet-300" size={28} />
            </div>
            <p className="text-sm font-semibold text-gray-500">No collections found</p>
            <p className="text-xs text-gray-400 mt-1">
              {search ? 'Try a different search term' : 'Collections will appear here when created'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((col) => {
              const productCount = col.collection_products?.length || 0;
              return (
                <Link
                  key={col.id}
                  href={`/collections/${col.slug}`}
                  className="group rounded-2xl border border-gray-100 bg-white hover:border-violet-200 hover:shadow-xl hover:shadow-violet-50 transition-all duration-300 overflow-hidden"
                >
                  {/* Banner */}
                  <div className="h-44 bg-gradient-to-br from-violet-100 via-purple-50 to-fuchsia-100 relative overflow-hidden">
                    {col.image_url ? (
                      <img
                        src={`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000/api/v1'}/collections/${col.id}/image/raw`}
                        alt={col.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Package className="text-violet-200" size={48} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    {/* Type badge */}
                    <div className="absolute top-3 left-3">
                      <span className={`text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full backdrop-blur-sm ${
                        col.type === 'auto'
                          ? 'bg-blue-500/80 text-white'
                          : 'bg-white/80 text-violet-700'
                      }`}>
                        {col.type === 'auto' ? '⚡ Auto' : '✋ Curated'}
                      </span>
                    </div>
                    {/* Product count */}
                    <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
                      <span className="text-xs font-bold text-violet-700">{productCount} items</span>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-5">
                    <h3 className="text-base font-bold text-gray-900 group-hover:text-violet-700 transition-colors">
                      {col.name}
                    </h3>
                    {col.description && (
                      <p className="text-sm text-gray-400 mt-1 line-clamp-2">{col.description}</p>
                    )}
                    <div className="mt-4">
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-violet-50 text-violet-700 rounded-xl text-sm font-semibold group-hover:bg-violet-100 transition-colors">
                        View Collection
                        <ChevronRight size={14} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
  );
}

function ChevronRight({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

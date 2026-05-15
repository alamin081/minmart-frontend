/**
 * Global Search Page — Cross-module debounced search
 * Features: 400ms debounce, recent searches, keyboard nav, entity icons, faceted filters
 */
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useDebounce } from '@/modules/system/hooks/useDebounce';
import { useGlobalSearch } from '@/modules/system/hooks/useSearch';
import {
  Search as SearchIcon, ArrowLeft, Package, Tag, Layers,
  Loader2, X, Clock, ArrowRight, Keyboard,
} from 'lucide-react';

const RECENT_KEY = 'minmart_recent_searches';
function loadRecent(): string[] { try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]').slice(0, 8); } catch { return []; } }
function saveRecent(q: string) { const all = [q, ...loadRecent().filter((r) => r !== q)].slice(0, 8); localStorage.setItem(RECENT_KEY, JSON.stringify(all)); }

export default function GlobalSearchPage() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query.trim(), 400);
  const inputRef = useRef<HTMLInputElement>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(-1);

  useEffect(() => { inputRef.current?.focus(); setRecentSearches(loadRecent()); }, []);

  const { data: results, isLoading, isFetching } = useGlobalSearch(debouncedQuery);
  const products = results?.products || results?.data || [];
  const hasResults = products.length > 0;

  const handleSelect = useCallback((item: any) => {
    saveRecent(query.trim());
    router.push(`/dashboard/admin/products/${item.id}`);
  }, [query, router]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx((p) => Math.min(p + 1, products.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx((p) => Math.max(p - 1, -1)); }
    else if (e.key === 'Enter' && selectedIdx >= 0 && products[selectedIdx]) { handleSelect(products[selectedIdx]); }
    else if (e.key === 'Escape') { setQuery(''); inputRef.current?.blur(); }
  };

  const applyRecent = (q: string) => { setQuery(q); inputRef.current?.focus(); };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/admin" className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50"><ArrowLeft size={18} className="text-gray-500" /></Link>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200"><SearchIcon className="text-white" size={22} /></div>
          Global Search
        </h1>
      </div>

      {/* Search Input */}
      <div className="relative">
        <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={22} />
        <input ref={inputRef} type="text" value={query} onChange={(e) => { setQuery(e.target.value); setSelectedIdx(-1); }}
          onKeyDown={handleKeyDown} placeholder="Search products, variants, categories, suppliers..."
          className="w-full pl-14 pr-14 py-4 bg-white border-2 border-gray-200 rounded-2xl text-base text-gray-900 focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 transition-all placeholder:text-gray-300 shadow-sm" />
        {query && <button onClick={() => { setQuery(''); setSelectedIdx(-1); }} className="absolute right-14 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-gray-100"><X size={18} className="text-gray-400" /></button>}
        {isFetching && <Loader2 className="absolute right-5 top-1/2 -translate-y-1/2 animate-spin text-indigo-400" size={18} />}
      </div>

      {/* Keyboard hint */}
      <div className="flex items-center gap-4 text-[10px] text-gray-400">
        <span className="flex items-center gap-1"><Keyboard size={11} /> <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-[9px] font-mono">↑↓</kbd> Navigate</span>
        <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-[9px] font-mono">Enter</kbd> Select</span>
        <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-[9px] font-mono">Esc</kbd> Clear</span>
      </div>

      {/* Recent Searches */}
      {!debouncedQuery && recentSearches.length > 0 && (
        <div>
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-2 flex items-center gap-1.5"><Clock size={12} /> Recent Searches</p>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((r) => (
              <button key={r} onClick={() => applyRecent(r)} className="px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 hover:border-indigo-300 hover:bg-indigo-50 transition-all">{r}</button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {debouncedQuery.length >= 2 && (
        <>
          {isLoading ? (
            <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-100 rounded-xl" /><div className="flex-1"><div className="h-4 bg-gray-100 rounded w-48 mb-2" /><div className="h-3 bg-gray-100 rounded w-24" /></div>
              </div>
            ))}</div>
          ) : !hasResults ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm">
              <SearchIcon className="mx-auto text-gray-300 mb-4" size={36} />
              <p className="text-sm font-semibold text-gray-500">No results for &ldquo;{debouncedQuery}&rdquo;</p>
              <p className="text-xs text-gray-400 mt-1">Try different keywords or check spelling</p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">{products.length} result{products.length !== 1 ? 's' : ''}</p>
              {products.map((item: any, idx: number) => (
                <div key={item.id} onClick={() => handleSelect(item)}
                  className={`bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition-all cursor-pointer group ${idx === selectedIdx ? 'border-indigo-400 ring-2 ring-indigo-100' : 'border-gray-100 hover:border-indigo-200'}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-50 to-indigo-100 flex items-center justify-center shrink-0">
                      <Package className="text-indigo-500" size={22} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-800 group-hover:text-indigo-700 transition-colors truncate">{item.name}</p>
                      <div className="flex items-center gap-3 mt-1">
                        {item.slug && <span className="text-[11px] text-gray-400">/{item.slug}</span>}
                        {item.category?.name && <span className="text-[11px] text-gray-400 flex items-center gap-1"><Tag size={10} /> {item.category.name}</span>}
                        {item.variants && <span className="text-[11px] text-gray-400 flex items-center gap-1"><Layers size={10} /> {item.variants.length} variants</span>}
                      </div>
                    </div>
                    <ArrowRight size={14} className="text-gray-300 group-hover:text-indigo-500 transition-colors shrink-0" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Empty state when no query */}
      {!debouncedQuery && recentSearches.length === 0 && (
        <div className="text-center py-16">
          <SearchIcon className="mx-auto text-gray-200 mb-4" size={48} />
          <p className="text-sm text-gray-500">Type at least 2 characters to search</p>
          <p className="text-xs text-gray-400 mt-1">Search across products, variants, categories, suppliers, and more</p>
        </div>
      )}
    </div>
  );
}

/**
 * ProductFilters — Filter bar for product list
 * Search, status, category, tags, featured toggle, per-page, bulk actions
 */
'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Search, Filter, X, Star, Trash2, Check, XCircle } from 'lucide-react';
import { TagBadge, TAG_CONFIG } from '@/components/shared/TagBadge';
import { useCategoryTree } from '@/modules/catalog/hooks/useCategories';
import { ALLOWED_TAGS } from '@/types/product.types';
import type { Category } from '@/types/product.types';

interface ProductFiltersProps {
  search: string;
  onSearchChange: (search: string) => void;
  status: string;
  onStatusChange: (status: string) => void;
  categoryId: string;
  onCategoryChange: (id: string) => void;
  tags: string[];
  onTagsChange: (tags: string[]) => void;
  isFeatured: string;
  onFeaturedChange: (value: string) => void;
  perPage: number;
  onPerPageChange: (n: number) => void;
  // Bulk actions
  selectedCount: number;
  onBulkActivate?: () => void;
  onBulkDeactivate?: () => void;
  onBulkDelete?: () => void;
}

function flattenCategories(cats: Category[], level = 0): { id: number; name: string; level: number }[] {
  const result: { id: number; name: string; level: number }[] = [];
  cats.forEach((c) => {
    result.push({ id: c.id, name: c.name, level });
    if (c.children) result.push(...flattenCategories(c.children, level + 1));
  });
  return result;
}

export function ProductFilters({
  search, onSearchChange,
  status, onStatusChange,
  categoryId, onCategoryChange,
  tags, onTagsChange,
  isFeatured, onFeaturedChange,
  perPage, onPerPageChange,
  selectedCount, onBulkActivate, onBulkDeactivate, onBulkDelete,
}: ProductFiltersProps) {
  const [searchInput, setSearchInput] = useState(search);
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const tagRef = useRef<HTMLDivElement>(null);
  const { data: categoryTree } = useCategoryTree();
  const flatCats = categoryTree ? flattenCategories(categoryTree) : [];

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => onSearchChange(searchInput), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Close tag dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (tagRef.current && !tagRef.current.contains(e.target as Node)) setShowTagDropdown(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggleTag = (tag: string) => {
    if (tags.includes(tag)) onTagsChange(tags.filter(t => t !== tag));
    else onTagsChange([...tags, tag]);
  };

  const hasActiveFilters = status || categoryId || tags.length > 0 || isFeatured;

  const clearAll = () => {
    setSearchInput('');
    onSearchChange('');
    onStatusChange('');
    onCategoryChange('');
    onTagsChange([]);
    onFeaturedChange('');
  };

  return (
    <div className="space-y-3">
      {/* Bulk actions bar */}
      {selectedCount > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 bg-violet-50 border border-violet-200 rounded-xl animate-in slide-in-from-top-1">
          <span className="text-sm font-bold text-violet-700">{selectedCount} selected</span>
          <div className="flex items-center gap-1.5 ml-auto">
            <button onClick={onBulkActivate} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 text-white rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors">
              <Check size={12} /> Activate
            </button>
            <button onClick={onBulkDeactivate} className="flex items-center gap-1 px-3 py-1.5 bg-amber-500 text-white rounded-lg text-xs font-bold hover:bg-amber-600 transition-colors">
              <XCircle size={12} /> Deactivate
            </button>
            <button onClick={onBulkDelete} className="flex items-center gap-1 px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-bold hover:bg-red-600 transition-colors">
              <Trash2 size={12} /> Delete
            </button>
          </div>
        </div>
      )}

      {/* Filter row */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Search */}
        <div className="flex-1 min-w-[240px] relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name or SKU..."
            className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-violet-300 focus:ring-2 focus:ring-violet-100 transition-all placeholder:text-gray-300"
          />
        </div>

        {/* Status */}
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          className="px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-violet-300 appearance-none cursor-pointer min-w-[120px]"
        >
          <option value="">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="DRAFT">Draft</option>
          <option value="ARCHIVED">Archived</option>
        </select>

        {/* Category */}
        <select
          value={categoryId}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-violet-300 appearance-none cursor-pointer min-w-[140px]"
        >
          <option value="">All Categories</option>
          {flatCats.map((c) => (
            <option key={c.id} value={c.id}>{'—'.repeat(c.level)} {c.name}</option>
          ))}
        </select>

        {/* Tags multi-select */}
        <div ref={tagRef} className="relative">
          <button
            type="button"
            onClick={() => setShowTagDropdown(!showTagDropdown)}
            className={`flex items-center gap-1.5 px-3 py-2.5 border rounded-xl text-sm font-medium transition-colors ${
              tags.length > 0
                ? 'bg-violet-50 border-violet-200 text-violet-700'
                : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            <Filter size={14} />
            Tags
            {tags.length > 0 && (
              <span className="bg-violet-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{tags.length}</span>
            )}
          </button>
          {showTagDropdown && (
            <div className="absolute z-50 mt-1 right-0 w-52 bg-white border border-gray-200 rounded-xl shadow-lg py-1 max-h-56 overflow-y-auto">
              {ALLOWED_TAGS.map((tag) => {
                const selected = tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`w-full px-3 py-2 flex items-center gap-2 text-left hover:bg-gray-50 transition-colors ${selected ? 'bg-violet-50/50' : ''}`}
                  >
                    <div className={`w-3.5 h-3.5 rounded border-2 flex items-center justify-center shrink-0 ${selected ? 'bg-violet-600 border-violet-600' : 'border-gray-300'}`}>
                      {selected && <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                    </div>
                    <span className="text-sm">{TAG_CONFIG[tag]?.icon} {TAG_CONFIG[tag]?.label || tag}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Featured toggle */}
        <button
          type="button"
          onClick={() => onFeaturedChange(isFeatured === 'true' ? '' : 'true')}
          className={`flex items-center gap-1 px-3 py-2.5 border rounded-xl text-sm font-medium transition-colors ${
            isFeatured === 'true'
              ? 'bg-amber-50 border-amber-200 text-amber-700'
              : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
          }`}
        >
          <Star size={14} className={isFeatured === 'true' ? 'fill-amber-400' : ''} />
          Featured
        </button>

        {/* Clear filters */}
        {hasActiveFilters && (
          <button onClick={clearAll} className="flex items-center gap-1 px-2 py-2 text-gray-400 hover:text-red-500 transition-colors text-xs">
            <X size={14} /> Clear
          </button>
        )}
      </div>

      {/* Active tag badges */}
      {tags.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-gray-400 mr-1">Tags:</span>
          {tags.map(tag => (
            <TagBadge key={tag} tag={tag} size="sm" removable onRemove={() => toggleTag(tag)} />
          ))}
        </div>
      )}

      {/* Per-page selector */}
      <div className="flex items-center justify-end">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span>Show</span>
          <select
            value={perPage}
            onChange={(e) => onPerPageChange(Number(e.target.value))}
            className="px-2 py-1 border border-gray-200 rounded-lg text-xs bg-white"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          <span>per page</span>
        </div>
      </div>
    </div>
  );
}

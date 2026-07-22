/**
 * CollectionRulesBuilder — Visual rules editor for auto collections
 *
 * Builds the rules JSONB object for auto collection filtering
 */
'use client';

import { useState, useEffect } from 'react';
import { Zap, RotateCcw } from 'lucide-react';
import { ALL_TAGS, TAG_CONFIG } from '@/components/shared/TagBadge';
import type { CollectionRules } from '@/lib/api/collection.api';

interface CollectionRulesBuilderProps {
  value?: CollectionRules;
  onChange: (rules: CollectionRules) => void;
  categories?: { id: number; name: string }[];
}

export function CollectionRulesBuilder({
  value,
  onChange,
  categories = [],
}: CollectionRulesBuilderProps) {
  const defaultRules: CollectionRules = {
    filters: { tags: [], tagMatch: 'any', categories: [], inStock: false },
    sort: { field: 'createdAt', order: 'DESC' },
    limit: 50,
  };

  const [rules, setRules] = useState<CollectionRules>(value || defaultRules);

  // Sync from parent when value changes (deep comparison)
  useEffect(() => {
    const incoming = value || defaultRules;
    setRules((prev) => {
      if (JSON.stringify(prev) !== JSON.stringify(incoming)) {
        return incoming;
      }
      return prev;
    });
  }, [JSON.stringify(value)]);

  const updateFilters = (key: string, val: any) => {
    const updated = {
      ...rules,
      filters: { ...rules.filters, [key]: val },
    };
    setRules(updated);
    onChange(updated);
  };

  const updateSort = (field: string, order: string) => {
    const updated = {
      ...rules,
      sort: { field, order } as CollectionRules['sort'],
    };
    setRules(updated);
    onChange(updated);
  };

  const updateLimit = (limit: number) => {
    const updated = { ...rules, limit };
    setRules(updated);
    onChange(updated);
  };

  const reset = () => {
    const empty: CollectionRules = {
      filters: { tags: [], tagMatch: 'any', categories: [], inStock: false },
      sort: { field: 'createdAt', order: 'DESC' },
      limit: 50,
    };
    setRules(empty);
    onChange(empty);
  };

  const inputClass =
    'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-400 focus:ring-1 focus:ring-violet-400/30 transition-all';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap className="text-amber-500" size={16} />
          <span className="text-sm font-bold text-gray-800">Auto-Collection Rules</span>
        </div>
        <button
          type="button"
          onClick={reset}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors"
        >
          <RotateCcw size={12} />
          Reset
        </button>
      </div>

      {/* Tags Filter */}
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-2">
          Filter by Tags
        </label>
        <div className="flex flex-wrap gap-1.5">
          {ALL_TAGS.map((tag) => {
            const config = TAG_CONFIG[tag];
            const isSelected = rules.filters?.tags?.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  const current = rules.filters?.tags || [];
                  const updated = isSelected
                    ? current.filter((t) => t !== tag)
                    : [...current, tag];
                  updateFilters('tags', updated);
                }}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                  isSelected
                    ? `${config.bgClass} ${config.textClass} ${config.borderClass}`
                    : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-300'
                }`}
              >
                <span>{config.icon}</span>
                {config.label}
              </button>
            );
          })}
        </div>
        {/* Tag match mode */}
        {(rules.filters?.tags?.length || 0) > 1 && (
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs text-gray-500">Match:</span>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="radio"
                name="tagMatch"
                checked={rules.filters?.tagMatch !== 'all'}
                onChange={() => updateFilters('tagMatch', 'any')}
                className="w-3 h-3 text-violet-600"
              />
              <span className="text-xs text-gray-600">Any tag</span>
            </label>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="radio"
                name="tagMatch"
                checked={rules.filters?.tagMatch === 'all'}
                onChange={() => updateFilters('tagMatch', 'all')}
                className="w-3 h-3 text-violet-600"
              />
              <span className="text-xs text-gray-600">All tags</span>
            </label>
          </div>
        )}
      </div>

      {/* Category Filter */}
      {categories.length > 0 && (
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-2">
            Categories
          </label>
          <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
            {categories.map((cat) => {
              const isSelected = rules.filters?.categories?.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    const current = rules.filters?.categories || [];
                    const updated = isSelected
                      ? current.filter((id) => id !== cat.id)
                      : [...current, cat.id];
                    updateFilters('categories', updated);
                  }}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                    isSelected
                      ? 'bg-violet-50 text-violet-700 border-violet-200'
                      : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Additional Filters */}
      <div className="grid grid-cols-2 gap-4">
        {/* Min Rating */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">
            Minimum Rating
          </label>
          <select
            value={rules.filters?.minRating || ''}
            onChange={(e) => updateFilters('minRating', e.target.value ? Number(e.target.value) : undefined)}
            className={inputClass}
          >
            <option value="">Any</option>
            <option value="3">3+ stars</option>
            <option value="3.5">3.5+ stars</option>
            <option value="4">4+ stars</option>
            <option value="4.5">4.5+ stars</option>
          </select>
        </div>

        {/* Created After */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">
            Created After
          </label>
          <input
            type="date"
            value={rules.filters?.createdAfter || ''}
            onChange={(e) => updateFilters('createdAfter', e.target.value || undefined)}
            className={inputClass}
          />
        </div>
      </div>

      {/* Checkboxes */}
      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={rules.filters?.inStock || false}
            onChange={(e) => updateFilters('inStock', e.target.checked)}
            className="w-3.5 h-3.5 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
          />
          <span className="text-xs text-gray-700">In stock only</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={rules.filters?.hasDiscount || false}
            onChange={(e) => updateFilters('hasDiscount', e.target.checked)}
            className="w-3.5 h-3.5 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
          />
          <span className="text-xs text-gray-700">On sale only</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={rules.filters?.isFeatured || false}
            onChange={(e) => updateFilters('isFeatured', e.target.checked)}
            className="w-3.5 h-3.5 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
          />
          <span className="text-xs text-gray-700">Featured only</span>
        </label>
      </div>

      {/* Sort */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">
            Sort By
          </label>
          <select
            value={rules.sort?.field || 'createdAt'}
            onChange={(e) => updateSort(e.target.value, rules.sort?.order || 'DESC')}
            className={inputClass}
          >
            <option value="createdAt">Newest</option>
            <option value="sales">Bestselling</option>
            <option value="rating">Highest Rated</option>
            <option value="price">Price</option>
            <option value="name">Name</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">
            Order
          </label>
          <select
            value={rules.sort?.order || 'DESC'}
            onChange={(e) => updateSort(rules.sort?.field || 'createdAt', e.target.value)}
            className={inputClass}
          >
            <option value="DESC">Descending</option>
            <option value="ASC">Ascending</option>
          </select>
        </div>
      </div>

      {/* Limit */}
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">
          Max Products
        </label>
        <input
          type="number"
          min={1}
          max={100}
          value={rules.limit || 50}
          onChange={(e) => updateLimit(Number(e.target.value) || 50)}
          className={`${inputClass} w-32`}
        />
        <p className="text-[10px] text-gray-400 mt-1">Maximum 100 products</p>
      </div>
    </div>
  );
}

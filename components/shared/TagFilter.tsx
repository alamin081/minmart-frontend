/**
 * TagFilter — User-facing tag filter sidebar for product browsing
 *
 * Features:
 * - Shows all tags with product counts
 * - Multi-select checkboxes
 * - Active filter chips (removable)
 * - Clear all button
 * - URL param sync (?tags=organic,new)
 * - Debounced filter updates
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { X, SlidersHorizontal, Loader2 } from 'lucide-react';
import { TagBadge, TAG_CONFIG, ALL_TAGS } from '@/components/shared/TagBadge';
import { useDebounce } from '@/hooks/use-debounce';
import { tagApi, type TagCount } from '@/lib/api/tag.api';

interface TagFilterProps {
  /** Called when selected tags change */
  onFilterChange?: (tags: string[]) => void;
  /** Externally controlled selected tags (overrides URL params) */
  selectedTags?: string[];
  /** Show compact mode (no header/description) */
  compact?: boolean;
  /** Sync with URL params */
  syncUrl?: boolean;
  /** CSS class */
  className?: string;
}

export function TagFilter({
  onFilterChange,
  selectedTags: controlledTags,
  compact = false,
  syncUrl = true,
  className = '',
}: TagFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // State
  const [tagCounts, setTagCounts] = useState<TagCount[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Init from URL params or controlled value
  useEffect(() => {
    if (controlledTags !== undefined) {
      setSelected(controlledTags);
    } else if (syncUrl) {
      const urlTags = searchParams.get('tags');
      if (urlTags) {
        setSelected(urlTags.split(',').filter(Boolean));
      }
    }
  }, [controlledTags, searchParams, syncUrl]);

  // Fetch tag counts
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const counts = await tagApi.getAllTags();
        if (!cancelled) setTagCounts(counts);
      } catch {
        // Use all tags with 0 counts as fallback
        if (!cancelled) {
          setTagCounts(ALL_TAGS.map(tag => ({ tag, count: 0 })));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Debounce selected for URL update
  const debouncedSelected = useDebounce(selected, 300);

  // Sync to URL when debounced value changes
  useEffect(() => {
    if (!syncUrl || controlledTags !== undefined) return;

    const params = new URLSearchParams(searchParams.toString());
    if (debouncedSelected.length > 0) {
      params.set('tags', debouncedSelected.join(','));
    } else {
      params.delete('tags');
    }
    // Remove page param when filters change
    params.delete('page');

    const newUrl = `${pathname}?${params.toString()}`;
    router.replace(newUrl, { scroll: false });
  }, [debouncedSelected, syncUrl, controlledTags]); // eslint-disable-line react-hooks/exhaustive-deps

  // Notify parent
  useEffect(() => {
    onFilterChange?.(selected);
  }, [selected]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleTag = useCallback((tag: string) => {
    setSelected((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }, []);

  const clearAll = useCallback(() => {
    setSelected([]);
  }, []);

  const removeTag = useCallback((tag: string) => {
    setSelected((prev) => prev.filter((t) => t !== tag));
  }, []);

  // Merge tag counts with all tags (show all even if 0 products)
  const allTagsWithCounts = ALL_TAGS.map((tag) => {
    const found = tagCounts.find((tc) => tc.tag === tag);
    return { tag, count: found?.count || 0 };
  }).sort((a, b) => b.count - a.count);

  return (
    <div className={`${className}`}>
      {/* Header */}
      {!compact && (
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-gray-500" />
            <h3 className="text-sm font-semibold text-gray-900">Tags</h3>
          </div>
          {selected.length > 0 && (
            <button
              onClick={clearAll}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors"
            >
              Clear all
            </button>
          )}
        </div>
      )}

      {/* Active filter chips */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3 pb-3 border-b border-gray-100">
          {selected.map((tag) => (
            <TagBadge
              key={tag}
              tag={tag}
              size="sm"
              removable
              onRemove={() => removeTag(tag)}
            />
          ))}
        </div>
      )}

      {/* Tag checkboxes */}
      {loading ? (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
          <span className="text-xs text-gray-400 ml-2">Loading tags...</span>
        </div>
      ) : (
        <div className="space-y-0.5">
          {allTagsWithCounts.map(({ tag, count }) => {
            const isSelected = selected.includes(tag);
            const config = TAG_CONFIG[tag];

            return (
              <label
                key={tag}
                className={[
                  'flex items-center gap-2.5 px-2 py-1.5 rounded-lg cursor-pointer transition-colors',
                  isSelected ? 'bg-blue-50' : 'hover:bg-gray-50',
                ].join(' ')}
              >
                {/* Checkbox */}
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleTag(tag)}
                  className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer"
                />

                {/* Icon + Label */}
                <span className="flex-shrink-0 text-sm">{config.icon}</span>
                <span className={`flex-1 text-sm ${isSelected ? 'font-medium text-gray-900' : 'text-gray-700'}`}>
                  {config.label}
                </span>

                {/* Count */}
                <span className={`text-xs tabular-nums ${isSelected ? 'text-blue-600 font-medium' : 'text-gray-400'}`}>
                  {count}
                </span>
              </label>
            );
          })}
        </div>
      )}

      {/* Result summary */}
      {selected.length > 0 && !loading && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-500 text-center">
            Filtering by{' '}
            <span className="font-medium text-gray-700">
              {selected.length} tag{selected.length > 1 ? 's' : ''}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}

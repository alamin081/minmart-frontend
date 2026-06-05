/**
 * ProductTagsInput — Admin multi-select tag input for product forms
 *
 * Features:
 * - Dropdown with all predefined tags
 * - Colored tag badges with icons
 * - Add/remove with animation
 * - Keyboard accessible
 */

'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { TagBadge, TAG_CONFIG, ALL_TAGS } from '@/components/shared/TagBadge';

interface ProductTagsInputProps {
  /** Currently selected tags */
  value: string[];
  /** Called when tags change */
  onChange: (tags: string[]) => void;
  /** Disable editing */
  disabled?: boolean;
  /** Tags that can't be removed (auto-applied) */
  readOnlyTags?: string[];
  /** Label text */
  label?: string;
}

export function ProductTagsInput({
  value = [],
  onChange,
  disabled = false,
  readOnlyTags = [],
  label = 'Product Tags',
}: ProductTagsInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filteredTags = ALL_TAGS.filter(
    (tag) => TAG_CONFIG[tag].label.toLowerCase().includes(search.toLowerCase()),
  );

  const toggleTag = (tag: string) => {
    if (readOnlyTags.includes(tag)) return;

    if (value.includes(tag)) {
      onChange(value.filter((t) => t !== tag));
    } else {
      onChange([...value, tag]);
    }
  };

  const removeTag = (tag: string) => {
    if (readOnlyTags.includes(tag)) return;
    onChange(value.filter((t) => t !== tag));
  };

  return (
    <div className="space-y-1.5" ref={containerRef}>
      {/* Label */}
      <label className="block text-sm font-medium text-gray-700">
        {label}
      </label>

      {/* Selected tags display */}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-1.5">
          {value.map((tag) => (
            <div
              key={tag}
              className="animate-in fade-in zoom-in-95 duration-200"
            >
              <TagBadge
                tag={tag}
                size="md"
                removable={!readOnlyTags.includes(tag) && !disabled}
                onRemove={() => removeTag(tag)}
              />
            </div>
          ))}
        </div>
      )}

      {/* Dropdown trigger */}
      {!disabled && (
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setIsOpen(!isOpen);
              if (!isOpen) setTimeout(() => inputRef.current?.focus(), 50);
            }}
            className={[
              'w-full flex items-center justify-between rounded-lg border px-3 py-2 text-sm',
              'bg-white hover:border-gray-400 transition-colors',
              isOpen ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-gray-300',
            ].join(' ')}
          >
            <span className="text-gray-500">
              {value.length === 0
                ? 'Select tags...'
                : `${value.length} tag${value.length > 1 ? 's' : ''} selected`}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Dropdown */}
          {isOpen && (
            <div className="absolute z-50 mt-1 w-full rounded-lg border border-gray-200 bg-white shadow-lg animate-in fade-in slide-in-from-top-1 duration-150">
              {/* Search */}
              <div className="p-2 border-b border-gray-100">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search tags..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-sm rounded-md border border-gray-200 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30"
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setIsOpen(false);
                  }}
                />
              </div>

              {/* Tag options */}
              <div className="max-h-56 overflow-y-auto p-1">
                {filteredTags.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-gray-400 text-center">
                    No tags found
                  </div>
                ) : (
                  filteredTags.map((tag) => {
                    const isSelected = value.includes(tag);
                    const isReadOnly = readOnlyTags.includes(tag);
                    const config = TAG_CONFIG[tag];

                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        disabled={isReadOnly}
                        className={[
                          'w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-sm transition-colors',
                          isSelected
                            ? 'bg-blue-50 text-blue-800'
                            : 'text-gray-700 hover:bg-gray-50',
                          isReadOnly ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
                        ].join(' ')}
                      >
                        {/* Checkbox */}
                        <span
                          className={[
                            'flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center transition-colors',
                            isSelected
                              ? 'bg-blue-600 border-blue-600'
                              : 'border-gray-300',
                          ].join(' ')}
                        >
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </span>

                        {/* Icon + Label */}
                        <span className="flex-shrink-0">{config.icon}</span>
                        <span className="flex-1 text-left font-medium">{config.label}</span>

                        {/* Color dot */}
                        <span className={`w-2 h-2 rounded-full ${config.dotColor}`} />

                        {isReadOnly && (
                          <span className="text-[10px] text-gray-400 uppercase tracking-wide">auto</span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Quick actions */}
              <div className="p-2 border-t border-gray-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onChange(ALL_TAGS.filter(t => !readOnlyTags.includes(t)))}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  Select all
                </button>
                <button
                  type="button"
                  onClick={() => onChange(readOnlyTags)}
                  className="text-xs text-gray-500 hover:text-gray-700 font-medium"
                >
                  Clear all
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

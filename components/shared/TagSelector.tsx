/**
 * TagSelector — Multi-select with colored badge chips and emoji icons
 * Builds on TAG_CONFIG from TagBadge for consistent styling
 */
'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { TAG_CONFIG, TagBadge } from './TagBadge';
import type { ProductTagName } from '@/types/product.types';
import { ALLOWED_TAGS } from '@/types/product.types';

interface TagSelectorProps {
  value: string[];
  onChange: (tags: string[]) => void;
  className?: string;
}

export function TagSelector({ value, onChange, className = '' }: TagSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggleTag = (tag: string) => {
    if (value.includes(tag)) {
      onChange(value.filter((t) => t !== tag));
    } else {
      onChange([...value, tag]);
    }
  };

  const removeTag = (tag: string) => {
    onChange(value.filter((t) => t !== tag));
  };

  return (
    <div ref={ref} className={`relative ${className}`}>
      {/* Selected tags display + toggle button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full min-h-[44px] px-3 py-2 border rounded-xl text-left flex items-center gap-2 flex-wrap transition-all ${
          open
            ? 'border-violet-400 ring-2 ring-violet-100'
            : 'border-gray-200 hover:border-gray-300'
        }`}
      >
        {value.length === 0 ? (
          <span className="text-sm text-gray-400">Select tags...</span>
        ) : (
          value.map((tag) => (
            <TagBadge
              key={tag}
              tag={tag}
              size="sm"
              removable
              onRemove={() => removeTag(tag)}
            />
          ))
        )}
        <ChevronDown
          className={`ml-auto w-4 h-4 text-gray-400 shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg py-2 max-h-64 overflow-y-auto animate-in fade-in slide-in-from-top-1 duration-150">
          {ALLOWED_TAGS.map((tag) => {
            const config = TAG_CONFIG[tag];
            const isSelected = value.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`w-full px-3 py-2 flex items-center gap-2.5 text-left hover:bg-gray-50 transition-colors ${
                  isSelected ? 'bg-violet-50/50' : ''
                }`}
              >
                {/* Checkbox indicator */}
                <div
                  className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-violet-600 border-violet-600'
                      : 'border-gray-300'
                  }`}
                >
                  {isSelected && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                {/* Tag icon + label */}
                <span className="text-base">{config?.icon || '🏷️'}</span>
                <span className="text-sm font-medium text-gray-700">
                  {config?.label || tag}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

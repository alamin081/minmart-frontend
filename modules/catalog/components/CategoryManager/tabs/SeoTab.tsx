/**
 * SeoTab — SEO title, meta description, keywords, Google preview
 */
'use client';

import { useState, useCallback } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { UseFormRegister, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import type { CategoryFormValues } from '../../../types/category.types';
import { SEO_TITLE_MAX, SEO_TITLE_WARN, SEO_DESC_MAX, SEO_DESC_WARN } from '../../../constants/category.constants';
import { GoogleSeoPreview } from '@/components/shared/GoogleSeoPreview';

interface SeoTabProps {
  register: UseFormRegister<CategoryFormValues>;
  setValue: UseFormSetValue<CategoryFormValues>;
  watch: UseFormWatch<CategoryFormValues>;
  slug: string;
}

function charCountColor(length: number, warn: number, max: number): string {
  if (length > max) return 'text-red-500';
  if (length >= warn) return 'text-amber-500';
  return 'text-gray-400';
}

export function SeoTab({ register, setValue, watch, slug }: SeoTabProps) {
  const name = watch('name');
  const seoTitle = watch('seoTitle');
  const seoDescription = watch('seoDescription');
  const seoKeywords = watch('seoKeywords');
  const [keywordInput, setKeywordInput] = useState('');

  const keywordList = seoKeywords ? seoKeywords.split(',').map((k) => k.trim()).filter(Boolean) : [];

  const addKeyword = useCallback(
    (kw: string) => {
      const trimmed = kw.trim();
      if (!trimmed || keywordList.includes(trimmed)) return;
      const updated = [...keywordList, trimmed].join(', ');
      setValue('seoKeywords', updated);
    },
    [keywordList, setValue],
  );

  const removeKeyword = useCallback(
    (kw: string) => {
      const updated = keywordList.filter((k) => k !== kw).join(', ');
      setValue('seoKeywords', updated);
    },
    [keywordList, setValue],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        addKeyword(keywordInput);
        setKeywordInput('');
      }
    },
    [keywordInput, addKeyword],
  );

  const autoFillTitle = useCallback(() => {
    setValue('seoTitle', `${name} | MinMart`);
  }, [name, setValue]);

  const inputBase = 'w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:border-violet-400 focus:ring-violet-100 transition-all placeholder:text-gray-300';

  // Auto-suggest keywords from category name
  const nameSuggestions = name
    ? name.toLowerCase().split(/\s+/).filter((w) => w.length > 2 && !keywordList.includes(w))
    : [];

  return (
    <div className="space-y-6">
      {/* SEO Title */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="cat-seo-title" className="text-sm font-semibold text-gray-700">
            SEO Title
          </label>
          <button
            type="button"
            onClick={autoFillTitle}
            className="flex items-center gap-1 text-[11px] font-medium text-violet-600 hover:text-violet-700"
          >
            <Sparkles size={11} /> Auto-fill
          </button>
        </div>
        <input id="cat-seo-title" {...register('seoTitle')} maxLength={70} placeholder={`${name || 'Category Name'} | MinMart`} className={inputBase} />
        <p className={`text-xs mt-1 text-right tabular-nums ${charCountColor(seoTitle.length, SEO_TITLE_WARN, SEO_TITLE_MAX)}`}>
          {seoTitle.length}/{SEO_TITLE_MAX}
        </p>
      </div>

      {/* Meta Description */}
      <div>
        <label htmlFor="cat-seo-desc" className="block text-sm font-semibold text-gray-700 mb-1.5">
          Meta Description
        </label>
        <textarea
          id="cat-seo-desc"
          {...register('seoDescription')}
          rows={3}
          maxLength={200}
          placeholder="Write a compelling description for search results..."
          className={`${inputBase} resize-none`}
        />
        <p className={`text-xs mt-1 text-right tabular-nums ${charCountColor(seoDescription.length, SEO_DESC_WARN, SEO_DESC_MAX)}`}>
          {seoDescription.length}/{SEO_DESC_MAX}
        </p>
      </div>

      {/* Keywords */}
      <div>
        <label htmlFor="cat-seo-kw" className="block text-sm font-semibold text-gray-700 mb-1.5">
          Keywords
        </label>
        <input
          id="cat-seo-kw"
          type="text"
          value={keywordInput}
          onChange={(e) => setKeywordInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type and press Enter or comma to add..."
          className={inputBase}
        />
        {/* Keyword chips */}
        {keywordList.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {keywordList.map((kw) => (
              <span key={kw} className="inline-flex items-center gap-1 px-2 py-1 bg-violet-50 border border-violet-200 rounded-lg text-xs font-medium text-violet-700">
                {kw}
                <button type="button" onClick={() => removeKeyword(kw)} className="text-violet-400 hover:text-red-500" aria-label={`Remove keyword ${kw}`}>
                  <X size={11} />
                </button>
              </span>
            ))}
          </div>
        )}
        {/* Suggestions */}
        {nameSuggestions.length > 0 && (
          <div className="mt-2">
            <p className="text-[10px] text-gray-400 mb-1">Suggestions:</p>
            <div className="flex flex-wrap gap-1">
              {nameSuggestions.slice(0, 5).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => addKeyword(s)}
                  className="px-2 py-0.5 text-[11px] bg-gray-100 hover:bg-violet-100 text-gray-600 hover:text-violet-700 rounded-md transition-colors"
                >
                  + {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Google Preview */}
      <GoogleSeoPreview
        title={seoTitle}
        description={seoDescription}
        url={`categories › ${slug || 'category-slug'}`}
        fallbackTitle={`${name || 'Category'} | MinMart`}
      />
    </div>
  );
}

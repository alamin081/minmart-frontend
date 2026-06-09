/**
 * SeoStep — Step 4 of product creation wizard (optional)
 * SEO title, meta description, keywords, Google preview
 */
'use client';

import { Globe, Search } from 'lucide-react';

export interface SeoValues {
  meta_title: string;
  meta_description: string;
  keywords: string;
}

interface SeoStepProps {
  values: SeoValues;
  productName: string;
  slug: string;
  onChange: (values: SeoValues) => void;
}

export function SeoStep({ values, productName, slug, onChange }: SeoStepProps) {
  const update = (key: keyof SeoValues, value: string) => {
    onChange({ ...values, [key]: value });
  };

  const previewTitle = values.meta_title || productName || 'Product Title';
  const previewDescription = values.meta_description || 'Add a meta description to improve search visibility...';
  const previewUrl = `minmart.com/products/${slug || 'product-slug'}`;

  const inputBase = 'w-full px-4 py-3 border rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 transition-all placeholder:text-gray-300';
  const inputOk = `${inputBase} border-gray-200 focus:border-violet-400 focus:ring-violet-100`;

  return (
    <div className="space-y-6">
      {/* SEO Fields */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">SEO &amp; Metadata</h3>
          <p className="text-xs text-gray-400 mt-0.5">Optimize for search engines (optional)</p>
        </div>
        <div className="p-6 space-y-5">
          {/* SEO Title */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              SEO Title
            </label>
            <input
              value={values.meta_title}
              onChange={(e) => update('meta_title', e.target.value)}
              maxLength={60}
              placeholder={productName || 'Enter SEO title...'}
              className={inputOk}
            />
            <div className="flex items-center justify-between mt-1.5">
              <p className="text-xs text-gray-400">Recommended: 50-60 characters</p>
              <span className={`text-xs font-medium tabular-nums ${
                values.meta_title.length > 60 ? 'text-red-500' : values.meta_title.length > 50 ? 'text-amber-500' : 'text-gray-400'
              }`}>
                {values.meta_title.length}/60
              </span>
            </div>
          </div>

          {/* Meta Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Meta Description
            </label>
            <textarea
              value={values.meta_description}
              onChange={(e) => update('meta_description', e.target.value)}
              maxLength={160}
              rows={3}
              placeholder="Write a compelling description for search results..."
              className={`${inputOk} resize-none`}
            />
            <div className="flex items-center justify-between mt-1.5">
              <p className="text-xs text-gray-400">Recommended: 120-160 characters</p>
              <span className={`text-xs font-medium tabular-nums ${
                values.meta_description.length > 160 ? 'text-red-500' : values.meta_description.length > 120 ? 'text-amber-500' : 'text-gray-400'
              }`}>
                {values.meta_description.length}/160
              </span>
            </div>
          </div>

          {/* Keywords */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Keywords
            </label>
            <input
              value={values.keywords}
              onChange={(e) => update('keywords', e.target.value)}
              placeholder="milk, dairy, fresh, organic (comma separated)"
              className={inputOk}
            />
            <p className="text-xs text-gray-400 mt-1.5">Separate keywords with commas</p>
          </div>
        </div>
      </div>

      {/* Google Search Preview */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white flex items-center gap-2">
          <Globe size={16} className="text-blue-500" />
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">
            Google Search Preview
          </h3>
        </div>
        <div className="p-6">
          <div className="max-w-xl">
            {/* Google-style preview */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                  <span className="text-white text-[8px] font-bold">M</span>
                </div>
                <span>{previewUrl}</span>
              </div>
              <h3 className="text-lg font-medium text-[#1a0dab] hover:underline cursor-pointer leading-snug">
                {previewTitle}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">
                {previewDescription}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

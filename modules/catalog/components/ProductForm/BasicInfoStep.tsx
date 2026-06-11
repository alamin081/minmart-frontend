/**
 * BasicInfoStep — Step 1 of product creation wizard
 * Product name, slug, category, brand, status, featured, tags, description
 */
'use client';

import { useState, useEffect } from 'react';
import { TagSelector } from '@/components/shared/TagSelector';
import { useCategoryTree } from '@/modules/catalog/hooks/useCategories';
import { generateSlug } from '@/lib/validations/product.schema';
import type { Category } from '@/types/product.types';

export interface BasicInfoValues {
  name: string;
  slug: string;
  description: string;
  category_id: number | undefined;
  brand_id: number | undefined;
  status: string;
  is_featured: boolean;
  tags: string[];
}

interface BasicInfoStepProps {
  values: BasicInfoValues;
  onChange: (values: BasicInfoValues) => void;
  errors?: Record<string, string>;
}

function flattenCategories(
  cats: Category[],
  level = 0,
): { id: number; name: string; level: number }[] {
  const result: { id: number; name: string; level: number }[] = [];
  cats.forEach((c) => {
    result.push({ id: c.id, name: c.name, level });
    if (c.children) result.push(...flattenCategories(c.children, level + 1));
  });
  return result;
}

export function BasicInfoStep({ values, onChange, errors = {} }: BasicInfoStepProps) {
  const { data: categoryTree } = useCategoryTree();
  const flatCats = categoryTree ? flattenCategories(categoryTree) : [];
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const update = (key: keyof BasicInfoValues, value: unknown) => {
    onChange({ ...values, [key]: value });
  };

  // Auto-generate slug from name
  useEffect(() => {
    if (!slugManuallyEdited && values.name) {
      update('slug', generateSlug(values.name));
    }
  }, [values.name, slugManuallyEdited]);

  const inputBase = 'w-full px-4 py-3 border rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 transition-all placeholder:text-gray-300';
  const inputOk = `${inputBase} border-gray-200 focus:border-violet-400 focus:ring-violet-100`;
  const inputErr = `${inputBase} border-red-300 focus:border-red-400 focus:ring-red-100 bg-red-50/30`;

  return (
    <div className="space-y-6">
      {/* Product Name */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Basic Information</h3>
          <p className="text-xs text-gray-400 mt-0.5">Product identity details</p>
        </div>
        <div className="p-6 space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              value={values.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="e.g., Fresh Organic Milk"
              className={errors.name ? inputErr : inputOk}
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>

          {/* Slug */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">URL Slug</label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-400 shrink-0">/products/</span>
              <input
                value={values.slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  update('slug', e.target.value);
                }}
                placeholder="auto-generated"
                className={`${inputOk} flex-1`}
              />
            </div>
            {values.slug && (
              <p className="text-xs text-gray-400 mt-1">
                Preview: <span className="text-violet-600 font-medium">/products/{values.slug}</span>
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
            <textarea
              value={values.description}
              onChange={(e) => update('description', e.target.value)}
              rows={3}
              placeholder="Brief product description..."
              className={`${inputOk} resize-none`}
            />
          </div>

          {/* Category + Status row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={values.category_id || ''}
                onChange={(e) => update('category_id', e.target.value ? Number(e.target.value) : undefined)}
                className={errors.category_id ? inputErr : inputOk}
              >
                <option value="">Select Category</option>
                {flatCats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {'—'.repeat(c.level)} {c.name}
                  </option>
                ))}
              </select>
              {errors.category_id && <p className="text-xs text-red-500 mt-1">{errors.category_id}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Status</label>
              <select
                value={values.status}
                onChange={(e) => update('status', e.target.value)}
                className={inputOk}
              >
                <option value="DRAFT">Draft</option>
                <option value="ACTIVE">Active</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
          </div>

          {/* Featured toggle */}
          <div>
            <button
              type="button"
              onClick={() => update('is_featured', !values.is_featured)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all ${
                values.is_featured
                  ? 'bg-amber-50 text-amber-700 border-2 border-amber-200 shadow-sm'
                  : 'bg-gray-50 text-gray-500 border-2 border-gray-100'
              }`}
            >
              <span className="text-lg">{values.is_featured ? '⭐' : '☆'}</span>
              {values.is_featured ? 'Featured Product' : 'Not Featured'}
            </button>
          </div>
        </div>
      </div>

      {/* Tags */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-teal-50 to-white">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Product Tags</h3>
          <p className="text-xs text-gray-400 mt-0.5">Categorize with tags for filtering &amp; collections</p>
        </div>
        <div className="p-6">
          <TagSelector value={values.tags} onChange={(tags) => update('tags', tags)} />
        </div>
      </div>
    </div>
  );
}

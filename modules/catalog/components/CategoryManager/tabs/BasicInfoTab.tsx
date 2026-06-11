/**
 * BasicInfoTab — Name, slug, parent, description, status, sort order
 */
'use client';

import { useCallback, useMemo, useState } from 'react';
import { Lock, Unlock, AlertTriangle } from 'lucide-react';
import type { UseFormRegister, UseFormSetValue, UseFormWatch, FieldErrors } from 'react-hook-form';
import type { CategoryFormValues, CategoryTreeNode } from '../../../types/category.types';
import { slugify, flattenTree, getDisabledParentIds, calculateLevel, calculatePath } from '../../../utils/category.utils';
import { MAX_CATEGORY_DEPTH, DESCRIPTION_MAX, SLUG_REGEX } from '../../../constants/category.constants';

interface BasicInfoTabProps {
  register: UseFormRegister<CategoryFormValues>;
  setValue: UseFormSetValue<CategoryFormValues>;
  watch: UseFormWatch<CategoryFormValues>;
  errors: FieldErrors<CategoryFormValues>;
  tree: CategoryTreeNode[];
  editingId: number | null;
}

export function BasicInfoTab({ register, setValue, watch, errors, tree, editingId }: BasicInfoTabProps) {
  const [slugLocked, setSlugLocked] = useState(false);
  const name = watch('name');
  const slug = watch('slug');
  const parentId = watch('parentId');
  const description = watch('description');

  const flatCats = useMemo(() => flattenTree(tree), [tree]);
  const disabledIds = useMemo(() => getDisabledParentIds(tree, editingId), [tree, editingId]);
  const computedLevel = useMemo(() => calculateLevel(tree, parentId ?? null), [tree, parentId]);
  const computedPath = useMemo(() => calculatePath(tree, parentId ?? null, slug || slugify(name || 'new')), [tree, parentId, slug, name]);

  // Auto-generate slug from name (unless locked)
  const handleNameChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      if (!slugLocked) {
        setValue('slug', slugify(val), { shouldValidate: true });
      }
    },
    [slugLocked, setValue],
  );

  const resetSlug = useCallback(() => {
    setSlugLocked(false);
    setValue('slug', slugify(name || ''), { shouldValidate: true });
  }, [name, setValue]);

  const inputBase = 'w-full px-4 py-3 border rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 transition-all placeholder:text-gray-300';
  const inputOk = `${inputBase} border-gray-200 focus:border-violet-400 focus:ring-violet-100`;
  const inputErr = `${inputBase} border-red-300 focus:border-red-400 focus:ring-red-100`;

  return (
    <div className="space-y-5">
      {/* Name */}
      <div>
        <label htmlFor="cat-name" className="block text-sm font-semibold text-gray-700 mb-1.5">
          Name <span className="text-red-500">*</span>
        </label>
        <input
          id="cat-name"
          {...register('name', { onChange: handleNameChange })}
          placeholder="e.g. Fresh Vegetables"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? 'cat-name-error' : undefined}
          className={errors.name ? inputErr : inputOk}
        />
        {errors.name && <p id="cat-name-error" className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
      </div>

      {/* Slug */}
      <div>
        <label htmlFor="cat-slug" className="block text-sm font-semibold text-gray-700 mb-1.5">
          Slug <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <input
            id="cat-slug"
            {...register('slug', {
              onChange: () => setSlugLocked(true),
            })}
            placeholder="fresh-vegetables"
            aria-invalid={!!errors.slug}
            aria-describedby="cat-slug-hint"
            className={`${errors.slug ? inputErr : inputOk} pr-10`}
          />
          <button
            type="button"
            onClick={slugLocked ? resetSlug : undefined}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-violet-600"
            title={slugLocked ? 'Reset to auto-generated slug' : 'Auto-generating from name'}
          >
            {slugLocked ? <Lock size={14} /> : <Unlock size={14} />}
          </button>
        </div>
        <p id="cat-slug-hint" className="text-xs text-gray-400 mt-1">
          minmart.com/categories/<span className="font-mono text-violet-600">{slug || '...'}</span>
        </p>
        {errors.slug && <p className="text-xs text-red-500 mt-1">{errors.slug.message}</p>}
      </div>

      {/* Parent Category */}
      <div>
        <label htmlFor="cat-parent" className="block text-sm font-semibold text-gray-700 mb-1.5">
          Parent Category
        </label>
        <select
          id="cat-parent"
          value={parentId ?? ''}
          onChange={(e) => setValue('parentId', e.target.value ? Number(e.target.value) : undefined)}
          className={`${inputOk} appearance-none cursor-pointer`}
        >
          <option value="">None (Root Category)</option>
          {flatCats.map((c) => {
            const disabled = disabledIds.has(c.id);
            const indent = '—'.repeat((c.level ?? 1) - 1);
            return (
              <option key={c.id} value={c.id} disabled={disabled}>
                {indent} {c.name} {disabled ? '(unavailable)' : ''}
              </option>
            );
          })}
        </select>
      </div>

      {/* Live level/path preview */}
      <div className="bg-violet-50 border border-violet-200 rounded-xl px-4 py-3 flex items-center gap-6 text-sm">
        <div>
          <span className="text-gray-500">Level: </span>
          <span className="font-bold text-violet-700">L{computedLevel}</span>
        </div>
        <div className="min-w-0">
          <span className="text-gray-500">Path: </span>
          <span className="font-mono text-violet-700 truncate">{computedPath}</span>
        </div>
      </div>

      {/* L4 warning */}
      {computedLevel >= MAX_CATEGORY_DEPTH && (
        <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <AlertTriangle size={16} className="text-amber-500 mt-0.5 shrink-0" />
          <p className="text-xs text-amber-700">
            This will be a Level {computedLevel} category — no further children allowed.
          </p>
        </div>
      )}

      {/* Description */}
      <div>
        <label htmlFor="cat-desc" className="block text-sm font-semibold text-gray-700 mb-1.5">
          Description
        </label>
        <textarea
          id="cat-desc"
          {...register('description')}
          rows={3}
          maxLength={DESCRIPTION_MAX}
          placeholder="Brief description of this category..."
          className={`${inputOk} resize-none`}
        />
        <p className="text-xs text-gray-400 mt-1 text-right">
          {(description || '').length}/{DESCRIPTION_MAX}
        </p>
      </div>

      {/* Status + Sort Order row */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="cat-status" className="block text-sm font-semibold text-gray-700 mb-1.5">
            Status
          </label>
          <label className="relative inline-flex items-center cursor-pointer gap-3">
            <input
              id="cat-status"
              type="checkbox"
              {...register('isActive')}
              className="sr-only peer"
            />
            <div className="w-10 h-6 bg-gray-200 peer-focus:ring-2 peer-focus:ring-violet-200 rounded-full peer peer-checked:bg-violet-600 transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full" />
            <span className="text-sm font-medium text-gray-700">{watch('isActive') ? 'Active' : 'Inactive'}</span>
          </label>
        </div>
        <div>
          <label htmlFor="cat-sort" className="block text-sm font-semibold text-gray-700 mb-1.5">
            Sort Order
          </label>
          <input
            id="cat-sort"
            type="number"
            {...register('sortOrder', { valueAsNumber: true })}
            min={0}
            className={`${inputOk} w-full`}
          />
          <p className="text-xs text-gray-400 mt-1">Lower number shown first</p>
        </div>
      </div>
    </div>
  );
}

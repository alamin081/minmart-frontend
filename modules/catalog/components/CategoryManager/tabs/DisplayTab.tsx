/**
 * DisplayTab — Icon, category image, banner image, theme color
 */
'use client';

import { useMemo } from 'react';
import { Upload, X, Folder } from 'lucide-react';
import type { UseFormRegister, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import type { CategoryFormValues } from '../../../types/category.types';
import { COLOR_PRESETS } from '../../../constants/category.constants';

interface DisplayTabProps {
  register: UseFormRegister<CategoryFormValues>;
  setValue: UseFormSetValue<CategoryFormValues>;
  watch: UseFormWatch<CategoryFormValues>;
}

export function DisplayTab({ register, setValue, watch }: DisplayTabProps) {
  const icon = watch('icon');
  const imageUrl = watch('imageUrl');
  const bannerImage = watch('bannerImage');
  const themeColor = watch('themeColor');

  const inputBase = 'w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:border-violet-400 focus:ring-violet-100 transition-all placeholder:text-gray-300';

  return (
    <div className="space-y-6">
      {/* Icon */}
      <div className="bg-white border border-gray-100 rounded-xl p-5">
        <h4 className="text-sm font-bold text-gray-700 mb-3">Category Icon</h4>
        <div className="space-y-3">
          <div>
            <label htmlFor="cat-icon" className="block text-xs font-medium text-gray-500 mb-1">
              Icon URL or Lucide icon name
            </label>
            <input
              id="cat-icon"
              {...register('icon')}
              placeholder="e.g. https://... or apple"
              className={inputBase}
            />
          </div>
          {icon && (
            <div className="flex items-center gap-4">
              <span className="text-xs text-gray-400">Preview:</span>
              <div className="flex items-center gap-3">
                {icon.startsWith('http') ? (
                  <>
                    <img src={icon} alt="Icon 20px" className="w-5 h-5 rounded object-cover border" />
                    <img src={icon} alt="Icon 32px" className="w-8 h-8 rounded object-cover border" />
                  </>
                ) : (
                  <>
                    <div className="w-5 h-5 flex items-center justify-center text-gray-500">
                      <Folder size={20} />
                    </div>
                    <code className="text-xs bg-gray-100 px-2 py-1 rounded">{icon}</code>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => setValue('icon', '')}
                className="text-xs text-red-500 hover:text-red-700"
              >
                Remove
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Category Image */}
      <div className="bg-white border border-gray-100 rounded-xl p-5">
        <h4 className="text-sm font-bold text-gray-700 mb-3">Category Image</h4>
        <div className="space-y-3">
          <input
            {...register('imageUrl')}
            placeholder="Image URL (e.g. https://...)"
            className={inputBase}
          />
          {imageUrl ? (
            <div className="relative w-48 h-36 rounded-xl overflow-hidden border border-gray-200 group">
              <img src={imageUrl} alt="Category" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setValue('imageUrl', '')}
                className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={12} />
              </button>
            </div>
          ) : (
            <div className="w-48 h-36 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-300">
              <Upload size={24} />
              <p className="text-xs mt-1">400×300 recommended</p>
            </div>
          )}
        </div>
      </div>

      {/* Banner Image */}
      <div className="bg-white border border-gray-100 rounded-xl p-5">
        <h4 className="text-sm font-bold text-gray-700 mb-3">Banner Image</h4>
        <div className="space-y-3">
          <input
            {...register('bannerImage')}
            placeholder="Banner URL (e.g. https://...)"
            className={inputBase}
          />
          {bannerImage ? (
            <div className="relative w-full h-[60px] rounded-xl overflow-hidden border border-gray-200 group">
              <img src={bannerImage} alt="Banner" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setValue('bannerImage', '')}
                className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={12} />
              </button>
            </div>
          ) : (
            <div className="w-full h-[60px] border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center text-gray-300">
              <p className="text-xs">1200×300 recommended</p>
            </div>
          )}
        </div>
      </div>

      {/* Theme Color */}
      <div className="bg-white border border-gray-100 rounded-xl p-5">
        <h4 className="text-sm font-bold text-gray-700 mb-3">Theme Color</h4>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={themeColor || '#6B7280'}
              onChange={(e) => setValue('themeColor', e.target.value)}
              className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer p-0.5"
            />
            <input
              {...register('themeColor')}
              placeholder="#4CAF50"
              maxLength={7}
              className={`${inputBase} max-w-[140px] font-mono`}
            />
            {themeColor && (
              <button
                type="button"
                onClick={() => setValue('themeColor', '')}
                className="text-xs text-gray-400 hover:text-red-500"
              >
                Clear
              </button>
            )}
          </div>

          {/* Presets */}
          <div className="flex items-center gap-2">
            {COLOR_PRESETS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setValue('themeColor', c.hex)}
                title={c.label}
                className={`w-7 h-7 rounded-lg border-2 transition-all ${
                  themeColor === c.hex ? 'border-gray-800 scale-110' : 'border-transparent hover:scale-105'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          {/* Live preview */}
          {themeColor && (
            <div className="mt-3">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Preview in tree</p>
              <div
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-gray-50"
                style={{ borderLeft: `3px solid ${themeColor}` }}
              >
                <div className="w-5 h-5 text-gray-400"><Folder size={16} /></div>
                <span className="text-sm font-medium text-gray-700">Sample Category</span>
                <span
                  className="w-3 h-3 rounded-sm border border-gray-200"
                  style={{ backgroundColor: themeColor }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

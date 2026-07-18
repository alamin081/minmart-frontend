/**
 * DisplayTab — Icon, category image, banner image, theme color
 * Custom file upload slots with drag & drop, previews, replace, and remove support.
 * Supports pending uploads during new category creation.
 */
'use client';

import { useMemo, useRef, useState, useEffect } from 'react';
import { Upload, X, Folder, Loader2 } from 'lucide-react';
import { DynamicLucideIcon } from '../DynamicLucideIcon';
import type { UseFormRegister, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import type { CategoryFormValues, CategoryTreeNode } from '../../../types/category.types';
import { COLOR_PRESETS } from '../../../constants/category.constants';
import { useUploadCategoryImage, useDeleteCategoryImage } from '../../../hooks/useCategoryMutations';
import toast from 'react-hot-toast';

interface DisplayTabProps {
  register: UseFormRegister<CategoryFormValues>;
  setValue: UseFormSetValue<CategoryFormValues>;
  watch: UseFormWatch<CategoryFormValues>;
  categoryLevel: number;
  categoryId?: number | null;
  categoryNode?: CategoryTreeNode | null;
  pendingFiles: Record<string, File>;
  setPendingFiles: React.Dispatch<React.SetStateAction<Record<string, File>>>;
}

export function DisplayTab({
  register,
  setValue,
  watch,
  categoryLevel,
  categoryId,
  categoryNode,
  pendingFiles,
  setPendingFiles,
}: DisplayTabProps) {
  const icon = watch('icon');
  const themeColor = watch('themeColor');

  const inputBase =
    'w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:border-violet-400 focus:ring-violet-100 transition-all placeholder:text-gray-300';

  // 1. Mutations
  const uploadMut = useUploadCategoryImage();
  const deleteMut = useDeleteCategoryImage();

  // Track uploading/removing states per imageType
  const [activeSlotAction, setActiveSlotAction] = useState<{
    type: 'upload' | 'remove';
    imageType: string;
  } | null>(null);

  // Helper to find image URL by type from categoryNode
  const getSlotImage = (imageType: string): string | null => {
    if (!categoryNode) return null;
    const imgObj = categoryNode.images?.find((img) => img.imageType === imageType);
    return imgObj ? imgObj.imageUrl : null;
  };

  const handleUpload = async (imageType: string, file: File) => {
    // Validation
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      toast.error('Invalid file format. Allowed formats: JPG, JPEG, PNG, WEBP');
      return;
    }

    const maxSize = 5 * 1024 * 1024; // 5 MB
    if (file.size > maxSize) {
      toast.error('Image size exceeds maximum allowed size of 5MB');
      return;
    }

    if (categoryId) {
      // Immediate upload in Edit Mode
      setActiveSlotAction({ type: 'upload', imageType });
      try {
        await uploadMut.mutateAsync({ id: categoryId, imageType, file });
      } catch (e) {
        // toast is already shown by mutation onError
      } finally {
        setActiveSlotAction(null);
      }
    } else {
      // Stage upload in Create Mode
      setPendingFiles((prev) => ({ ...prev, [imageType]: file }));
      toast.success(`${imageType.replace('_', ' ')} staged for upload`);
    }
  };

  const handleRemove = async (imageType: string) => {
    if (categoryId) {
      // Immediate delete in Edit Mode
      if (!confirm(`Are you sure you want to remove this ${imageType.replace('_', ' ')}?`)) {
        return;
      }

      setActiveSlotAction({ type: 'remove', imageType });
      try {
        await deleteMut.mutateAsync({ id: categoryId, imageType });
        // Clear associated form value for backward compatibility if applicable
        if (imageType === 'thumbnail') {
          setValue('imageUrl', '');
        } else if (imageType === 'cover_banner') {
          setValue('bannerImage', '');
        }
      } catch (e) {
        // toast is already shown by mutation
      } finally {
        setActiveSlotAction(null);
      }
    } else {
      // Clear staged file in Create Mode
      setPendingFiles((prev) => {
        const copy = { ...prev };
        delete copy[imageType];
        return copy;
      });
      toast.success(`${imageType.replace('_', ' ')} unstaged`);
    }
  };

  // Render Image Slot Component
  const ImageSlot = ({
    label,
    imageType,
    recommendedSize,
    disabled,
    disabledTooltip,
  }: {
    label: string;
    imageType: string;
    recommendedSize: string;
    disabled: boolean;
    disabledTooltip?: string;
  }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [dragActive, setDragActive] = useState(false);

    // Resolve Image URL: Local object URL for staged files, or Backend URL for persisted files
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    useEffect(() => {
      const pendingFile = pendingFiles[imageType];
      if (pendingFile) {
        const url = URL.createObjectURL(pendingFile);
        setImageUrl(url);
        return () => URL.revokeObjectURL(url);
      } else {
        setImageUrl(getSlotImage(imageType));
      }
    }, [pendingFiles, imageType]);

    const isUploading =
      uploadMut.isPending &&
      activeSlotAction?.type === 'upload' &&
      activeSlotAction?.imageType === imageType;
    const isRemoving =
      deleteMut.isPending &&
      activeSlotAction?.type === 'remove' &&
      activeSlotAction?.imageType === imageType;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        handleUpload(imageType, file);
      }
    };

    const handleDrag = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.type === 'dragenter' || e.type === 'dragover') {
        setDragActive(true);
      } else if (e.type === 'dragleave') {
        setDragActive(false);
      }
    };

    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      if (disabled) return;

      const file = e.dataTransfer.files?.[0];
      if (file) {
        handleUpload(imageType, file);
      }
    };

    return (
      <div className={`bg-white border border-gray-100 rounded-xl p-5 relative ${disabled ? 'opacity-50' : ''}`}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h4 className="text-sm font-bold text-gray-700">{label}</h4>
            <p className="text-xs text-gray-400 mt-0.5">{recommendedSize}</p>
          </div>
          {disabled && disabledTooltip && (
            <span className="text-[10px] font-semibold bg-amber-50 text-amber-700 px-2 py-0.5 rounded border border-amber-100">
              {disabledTooltip}
            </span>
          )}
          {!categoryId && pendingFiles[imageType] && (
            <span className="text-[10px] font-semibold bg-violet-50 text-violet-700 px-2 py-0.5 rounded border border-violet-100">
              Staged for upload
            </span>
          )}
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/jpeg,image/jpg,image/png,image/webp"
          className="hidden"
          disabled={disabled}
        />

        {imageUrl ? (
          <div className="relative w-full max-w-md h-36 rounded-xl overflow-hidden border border-gray-200 group">
            <img src={imageUrl} alt={label} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || isRemoving || disabled}
                className="px-3 py-1.5 bg-white text-gray-800 text-xs font-bold rounded-lg hover:bg-gray-100 transition-colors"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => handleRemove(imageType)}
                disabled={isUploading || isRemoving || disabled}
                className="px-3 py-1.5 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 transition-colors flex items-center gap-1"
              >
                {isRemoving ? <Loader2 className="w-3 h-3 animate-spin" /> : <X size={12} />} Remove
              </button>
            </div>
          </div>
        ) : (
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => {
              if (!disabled) {
                fileInputRef.current?.click();
              }
            }}
            className={`w-full max-w-md h-36 border-2 border-dashed rounded-xl flex flex-col items-center justify-center transition-all ${
              dragActive ? 'border-violet-400 bg-violet-50/30' : 'border-gray-200 hover:border-violet-300'
            } ${!disabled ? 'cursor-pointer' : 'cursor-not-allowed bg-gray-50/50'}`}
          >
            {isUploading ? (
              <div className="flex flex-col items-center justify-center text-violet-500">
                <Loader2 className="w-8 h-8 animate-spin" />
                <p className="text-xs font-medium mt-2">Uploading file...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-gray-400 text-center px-4">
                <Upload size={24} className="text-gray-300 mb-2" />
                {dragActive ? (
                  <p className="text-xs font-medium text-violet-500">Drop your file here</p>
                ) : (
                  <>
                    <p className="text-xs font-medium text-gray-600">
                      Drag & drop or <span className="text-violet-500 hover:text-violet-600 underline">browse</span>
                    </p>
                    <p className="text-[10px] text-gray-400 mt-1">JPEG, PNG or WEBP up to 5MB</p>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Icon Name Reference */}
      <div className="bg-white border border-gray-100 rounded-xl p-5">
        <h4 className="text-sm font-bold text-gray-700 mb-3">Lucide Icon Class</h4>
        <div className="space-y-3">
          <div>
            <label htmlFor="cat-icon" className="block text-xs font-medium text-gray-500 mb-1">
              Lucide icon name reference
            </label>
            <input
              id="cat-icon"
              {...register('icon')}
              placeholder="e.g. apple, juice, laptop, shirt"
              className={inputBase}
            />
          </div>
          {icon && (
            <div className="flex items-center gap-4">
              <span className="text-xs text-gray-400">Preview:</span>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 flex items-center justify-center text-violet-600">
                  <DynamicLucideIcon name={icon} size={20} />
                </div>
                <code className="text-xs bg-gray-100 px-2 py-1 rounded">{icon}</code>
              </div>
              <button
                type="button"
                onClick={() => setValue('icon', '', { shouldDirty: true, shouldTouch: true })}
                className="text-xs text-red-500 hover:text-red-700"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 4 Image Upload Slots */}
      <div className="space-y-6">
        <ImageSlot
          label="Icon Asset"
          imageType="icon"
          recommendedSize="128×128 recommended"
          disabled={false}
        />

        <ImageSlot
          label="Category Thumbnail"
          imageType="thumbnail"
          recommendedSize="400×300 recommended"
          disabled={false}
        />

        <ImageSlot
          label="Cover Banner"
          imageType="cover_banner"
          recommendedSize="1200×300 recommended"
          disabled={categoryLevel > 1}
          disabledTooltip="Top-level only"
        />

        <ImageSlot
          label="Mobile Banner"
          imageType="mobile_banner"
          recommendedSize="600×250 recommended"
          disabled={categoryLevel > 1}
          disabledTooltip="Top-level only"
        />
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
                  themeColor === c.hex
                    ? 'border-gray-800 scale-110'
                    : 'border-transparent hover:scale-105'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          {/* Live preview */}
          {themeColor && (
            <div className="mt-3">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                Preview in tree
              </p>
              <div
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-gray-50"
                style={{ borderLeft: `3px solid ${themeColor}` }}
              >
                <div className="w-5 h-5 text-gray-400 font-bold">
                  <Folder size={16} />
                </div>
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

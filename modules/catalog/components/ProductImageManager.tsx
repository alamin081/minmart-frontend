/**
 * ProductImageManager — Drag-drop upload, grid view, set primary, delete
 */
'use client';

import { useState, useRef, useCallback } from 'react';
import {
  useProductImages, useUploadImage, useSetPrimaryImage, useDeleteImage, getProductImageSrc,
} from '@/modules/catalog/hooks/useProductImages';
import { productImageApi } from '@/modules/catalog/api/productImage.api';
import type { ProductImage } from '@/types/product.types';
import {
  Upload, Trash2, Star, Loader2, ImageIcon, X, AlertCircle, Eye,
} from 'lucide-react';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_MB = 5;

interface Props {
  productId: number;
}

export function ProductImageManager({ productId }: Props) {
  const { data: images, isLoading } = useProductImages(productId);
  const uploadMutation = useUploadImage(productId);
  const setPrimaryMutation = useSetPrimaryImage(productId);
  const deleteMutation = useDeleteImage(productId);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) return `${file.name}: Only JPG, PNG, WEBP allowed`;
    if (file.size > MAX_SIZE_MB * 1024 * 1024) return `${file.name}: Max ${MAX_SIZE_MB}MB`;
    return null;
  };

  const handleFiles = useCallback((files: FileList | File[]) => {
    const fileArr = Array.from(files);
    const errs: string[] = [];
    const valid: File[] = [];

    fileArr.forEach((f) => {
      const err = validateFile(f);
      if (err) errs.push(err);
      else valid.push(f);
    });

    setErrors(errs);
    valid.forEach((f) => uploadMutation.mutate(f));
  }, [uploadMutation]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setDragActive(true); };
  const handleDragLeave = () => setDragActive(false);

  const imgList = (images || []) as ProductImage[];
  const primaryImage = imgList.find((i) => i.sort_order === 0) || imgList[0];

  return (
    <div className="space-y-4">
      {/* Upload Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
          dragActive
            ? 'border-violet-400 bg-violet-50 scale-[1.01]'
            : 'border-gray-200 bg-gray-50/50 hover:border-violet-300 hover:bg-violet-50/30'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.webp"
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
        <div className="flex flex-col items-center gap-2">
          {uploadMutation.isPending ? (
            <Loader2 className="animate-spin text-violet-500" size={32} />
          ) : (
            <Upload className={`${dragActive ? 'text-violet-500' : 'text-gray-400'}`} size={32} />
          )}
          <p className="text-sm font-semibold text-gray-600">
            {dragActive ? 'Drop images here' : 'Click or drag images to upload'}
          </p>
          <p className="text-xs text-gray-400">JPG, PNG, WEBP • Max {MAX_SIZE_MB}MB</p>
        </div>
      </div>

      {/* Validation Errors */}
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 space-y-1">
          {errors.map((err, i) => (
            <p key={i} className="text-xs text-red-600 flex items-center gap-1.5">
              <AlertCircle size={12} /> {err}
            </p>
          ))}
          <button onClick={() => setErrors([])} className="text-xs text-red-400 hover:text-red-600 mt-1">Dismiss</button>
        </div>
      )}

      {/* Image Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-square bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : imgList.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center">
          <ImageIcon className="mx-auto text-gray-300 mb-3" size={36} />
          <p className="text-sm font-semibold text-gray-500">No images yet</p>
          <p className="text-xs text-gray-400 mt-1">Upload product images to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {imgList.map((img) => {
            const isPrimary = img.id === primaryImage?.id;
            const src = productImageApi.getImageUrl(img.id);
            return (
              <div
                key={img.id}
                className={`relative group aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                  isPrimary ? 'border-violet-500 ring-2 ring-violet-200' : 'border-gray-100 hover:border-gray-300'
                }`}
              >
                {/* Image */}
                <img
                  src={src}
                  alt={img.alt_text || `Product image ${img.id}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />

                {/* Primary Badge */}
                {isPrimary && (
                  <div className="absolute top-2 left-2 px-2 py-0.5 bg-violet-600 text-white text-[10px] font-bold rounded-full flex items-center gap-1">
                    <Star size={10} className="fill-white" /> PRIMARY
                  </div>
                )}

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                  <button
                    onClick={() => setPreviewUrl(src)}
                    className="p-2 bg-white rounded-lg shadow-lg hover:bg-gray-100 transition-colors"
                    title="Preview"
                  >
                    <Eye size={16} className="text-gray-700" />
                  </button>
                  {!isPrimary && (
                    <button
                      onClick={() => setPrimaryMutation.mutate(img.id)}
                      disabled={setPrimaryMutation.isPending}
                      className="p-2 bg-white rounded-lg shadow-lg hover:bg-violet-50 transition-colors"
                      title="Set as primary"
                    >
                      <Star size={16} className="text-violet-600" />
                    </button>
                  )}
                  <button
                    onClick={() => {
                      if (confirm('Delete this image?')) deleteMutation.mutate(img.id);
                    }}
                    disabled={deleteMutation.isPending}
                    className="p-2 bg-white rounded-lg shadow-lg hover:bg-red-50 transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={16} className="text-red-500" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {previewUrl && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-8" onClick={() => setPreviewUrl(null)}>
          <button className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full" onClick={() => setPreviewUrl(null)}>
            <X className="text-white" size={24} />
          </button>
          <img src={previewUrl} alt="Preview" className="max-w-full max-h-full object-contain rounded-lg shadow-2xl" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}

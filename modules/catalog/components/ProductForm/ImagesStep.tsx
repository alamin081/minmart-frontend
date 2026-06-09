/**
 * ImagesStep — Step 3 of product creation wizard
 * Drag & drop upload, reorder, delete with confirmation
 */
'use client';

import { useState, useRef, useCallback } from 'react';
import { Upload, X, GripVertical, ImageIcon, AlertCircle } from 'lucide-react';

export interface ImageItem {
  id?: string;        // temp ID for local tracking
  file?: File;
  preview: string;
  sort_order: number;
  uploading?: boolean;
  progress?: number;
}

interface ImagesStepProps {
  images: ImageItem[];
  onChange: (images: ImageItem[]) => void;
}

const MAX_IMAGES = 10;
const MAX_SIZE_MB = 5;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function ImagesStep({ images, onChange }: ImagesStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [error, setError] = useState('');

  const validateFile = (file: File): string | null => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return `${file.name}: Only JPG, PNG, WebP allowed`;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      return `${file.name}: Max file size is ${MAX_SIZE_MB}MB`;
    }
    return null;
  };

  const addFiles = useCallback((files: FileList | File[]) => {
    setError('');
    const fileArray = Array.from(files);
    const remaining = MAX_IMAGES - images.length;

    if (remaining <= 0) {
      setError(`Maximum ${MAX_IMAGES} images allowed`);
      return;
    }

    const toAdd = fileArray.slice(0, remaining);
    const errors: string[] = [];

    const newImages: ImageItem[] = [];
    toAdd.forEach((file) => {
      const err = validateFile(file);
      if (err) {
        errors.push(err);
        return;
      }
      newImages.push({
        id: `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        preview: URL.createObjectURL(file),
        sort_order: images.length + newImages.length,
      });
    });

    if (errors.length) setError(errors.join('. '));
    if (newImages.length) onChange([...images, ...newImages]);
  }, [images, onChange]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) {
      addFiles(e.dataTransfer.files);
    }
  }, [addFiles]);

  const removeImage = (index: number) => {
    const updated = images.filter((_, i) => i !== index).map((img, i) => ({ ...img, sort_order: i }));
    onChange(updated);
  };

  // Drag-to-reorder
  const handleDragStart = (index: number) => setDragIndex(index);
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === index) return;
    const updated = [...images];
    const [dragged] = updated.splice(dragIndex, 1);
    updated.splice(index, 0, dragged);
    const reordered = updated.map((img, i) => ({ ...img, sort_order: i }));
    onChange(reordered);
    setDragIndex(index);
  };
  const handleDragEnd = () => setDragIndex(null);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Product Images</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Upload up to {MAX_IMAGES} images. First image = primary. Drag to reorder.
          </p>
        </div>

        <div className="p-6 space-y-4">
          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle size={14} className="text-red-500 shrink-0" />
              <p className="text-xs text-red-600">{error}</p>
            </div>
          )}

          {/* Drop zone */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
              dragOver
                ? 'border-violet-400 bg-violet-50'
                : 'border-gray-200 hover:border-violet-300 hover:bg-gray-50'
            }`}
          >
            <Upload className={`mx-auto mb-3 ${dragOver ? 'text-violet-500' : 'text-gray-300'}`} size={32} />
            <p className="text-sm font-semibold text-gray-600">
              {dragOver ? 'Drop images here' : 'Click or drag images to upload'}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              JPG, PNG, WebP • Max {MAX_SIZE_MB}MB each • {images.length}/{MAX_IMAGES} uploaded
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.webp"
            className="hidden"
            onChange={(e) => { if (e.target.files?.length) addFiles(e.target.files); e.target.value = ''; }}
          />

          {/* Image grid */}
          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {images.map((img, idx) => (
                <div
                  key={img.id || idx}
                  draggable
                  onDragStart={() => handleDragStart(idx)}
                  onDragOver={(e) => handleDragOver(e, idx)}
                  onDragEnd={handleDragEnd}
                  className={`relative group rounded-xl overflow-hidden border-2 aspect-square ${
                    dragIndex === idx
                      ? 'border-violet-400 opacity-50'
                      : idx === 0
                        ? 'border-violet-300 ring-2 ring-violet-100'
                        : 'border-gray-200'
                  } transition-all`}
                >
                  <img
                    src={img.preview}
                    alt={`Product image ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />

                  {/* Primary badge */}
                  {idx === 0 && (
                    <span className="absolute top-1.5 left-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-violet-600 text-white uppercase">
                      Primary
                    </span>
                  )}

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <div className="cursor-grab text-white/80 hover:text-white">
                      <GripVertical size={20} />
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removeImage(idx); }}
                      className="p-1.5 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  {/* Upload progress */}
                  {img.uploading && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200">
                      <div
                        className="h-full bg-violet-500 transition-all"
                        style={{ width: `${img.progress || 0}%` }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {images.length === 0 && (
            <div className="text-center py-4 text-gray-400">
              <ImageIcon size={28} className="mx-auto mb-2 opacity-40" />
              <p className="text-xs">No images uploaded yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

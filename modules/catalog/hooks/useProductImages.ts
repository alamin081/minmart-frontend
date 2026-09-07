/**
 * useProductImages — React Query hooks for image management
 */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productImageApi } from '@/modules/catalog/api/productImage.api';
import type { ProductImage } from '@/types/product.types';
import toast from 'react-hot-toast';

const IMAGES_KEY = (pid: number) => ['product-images', pid] as const;

export function useProductImages(productId: number | null) {
  return useQuery({
    queryKey: IMAGES_KEY(productId!),
    queryFn: () => productImageApi.getByProduct(productId!),
    enabled: !!productId,
    staleTime: 30_000,
  });
}

export function useUploadImage(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => productImageApi.upload(productId, file),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: IMAGES_KEY(productId) });
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success('Image uploaded successfully');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to upload image');
    },
  });
}

export function useSetPrimaryImage(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (imageId: number) => productImageApi.setPrimary(imageId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: IMAGES_KEY(productId) });
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success('Primary image updated');
    },
    onError: () => toast.error('Failed to set primary image'),
  });
}

export function useDeleteImage(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (imageId: number) => productImageApi.delete(imageId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: IMAGES_KEY(productId) });
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success('Image deleted');
    },
    onError: () => toast.error('Failed to delete image'),
  });
}

/** Helper to get image src URL — always uses the proxy endpoint so
 *  private S3 buckets are served via pre-signed URL redirect */
export function getProductImageSrc(image?: ProductImage | null): string {
  if (!image) return '';
  // Prefer proxy endpoint: backend generates pre-signed URL for S3,
  // internal route for DATABASE — works for all providers.
  if (image.id) return productImageApi.getImageUrl(image.id);
  // Legacy fallback for images without an id
  if (image.image_url) return image.image_url;
  return '';
}

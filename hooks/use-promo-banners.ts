/**
 * usePromoBanners — React Query hooks for Promo Banner data fetching & mutations.
 *
 * Every mutation hook properly invalidates cache via BANNERS_KEY.
 * No dummy callbacks — learned from Collections Bug 2.
 */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { promoBannerApi } from '@/lib/api/promoBanner.api';
import type {
  PromoBannerQueryParams,
  BulkBannerActionRequest,
  ReorderBannersRequest,
  PlacementZone,
} from '@/types/promo-banner.types';
import toast from 'react-hot-toast';

const BANNERS_KEY = ['promo-banners'] as const;

// ═══════════════════════════════════════════════════════════════
// QUERIES
// ═══════════════════════════════════════════════════════════════

/** Admin: list banners with search/filter/pagination */
export function usePromoBannersAdmin(params?: PromoBannerQueryParams) {
  return useQuery({
    queryKey: [...BANNERS_KEY, 'admin', params],
    queryFn: () => promoBannerApi.getAdminList(params),
    staleTime: 60_000,
  });
}

/** Admin: single banner detail by ID */
export function usePromoBanner(id: number) {
  return useQuery({
    queryKey: [...BANNERS_KEY, 'detail', id],
    queryFn: () => promoBannerApi.getById(id),
    enabled: !!id,
    staleTime: 60_000,
  });
}

/** Public: active banners for a specific zone */
export function usePublicBanners(zone: PlacementZone) {
  return useQuery({
    queryKey: [...BANNERS_KEY, 'public', zone],
    queryFn: () => promoBannerApi.getActiveByZone(zone),
    staleTime: 5 * 60_000,
  });
}

/** Public: all active banners grouped by zone (for homepage) */
export function useHomepageBanners() {
  return useQuery({
    queryKey: [...BANNERS_KEY, 'homepage'],
    queryFn: () => promoBannerApi.getAllActive(),
    staleTime: 5 * 60_000,
  });
}

// ═══════════════════════════════════════════════════════════════
// MUTATIONS
// ═══════════════════════════════════════════════════════════════

/** Create a new banner */
export function useCreateBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) => promoBannerApi.create(formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BANNERS_KEY });
      toast.success('Banner created successfully');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to create banner');
    },
  });
}

/** Update an existing banner */
export function useUpdateBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, formData }: { id: number; formData: FormData }) =>
      promoBannerApi.update(id, formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BANNERS_KEY });
      toast.success('Banner updated successfully');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to update banner');
    },
  });
}

/** Soft delete a banner */
export function useDeleteBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => promoBannerApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BANNERS_KEY });
      toast.success('Banner deleted');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to delete banner');
    },
  });
}

/** Restore a soft-deleted banner */
export function useRestoreBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => promoBannerApi.restore(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BANNERS_KEY });
      toast.success('Banner restored');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to restore banner');
    },
  });
}

/** Upload/replace image for a banner */
export function useUploadBannerImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: number; file: File }) =>
      promoBannerApi.uploadImage(id, file),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BANNERS_KEY });
      toast.success('Image uploaded');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to upload image');
    },
  });
}

/** Remove image from a banner */
export function useRemoveBannerImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => promoBannerApi.removeImage(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BANNERS_KEY });
      toast.success('Image removed');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to remove image');
    },
  });
}

/** Bulk enable/disable/delete banners */
export function useBulkBannerAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: BulkBannerActionRequest) => promoBannerApi.bulkAction(data),
    onSuccess: (result, variables) => {
      qc.invalidateQueries({ queryKey: BANNERS_KEY });
      const actionLabel = variables.action === 'enable' ? 'enabled' : variables.action === 'disable' ? 'disabled' : 'deleted';
      toast.success(`${result.affected} banner(s) ${actionLabel}`);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || 'Bulk action failed');
    },
  });
}

/** Reorder banners within a zone */
export function useReorderBanners() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ReorderBannersRequest) => promoBannerApi.reorder(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BANNERS_KEY });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || 'Reorder failed');
    },
  });
}

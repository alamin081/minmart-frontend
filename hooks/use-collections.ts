/**
 * useCollections — React Query hooks for Collection data fetching & mutations
 */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  collectionApi,
  type Collection,
  type HomepageCollection,
  type CreateCollectionRequest,
} from '@/lib/api/collection.api';
import toast from 'react-hot-toast';

const COLLECTIONS_KEY = ['collections'] as const;

// ─── Public: All active collections ─────────────────────────

export function useCollections() {
  return useQuery({
    queryKey: [...COLLECTIONS_KEY, 'all'],
    queryFn: () => collectionApi.getAll(),
    staleTime: 5 * 60_000,
  });
}

// ─── Admin: All collections (including inactive) ────────────

export function useCollectionsAdmin() {
  return useQuery({
    queryKey: [...COLLECTIONS_KEY, 'admin'],
    queryFn: () => collectionApi.getAllForAdmin(),
    staleTime: 60_000,
  });
}

// ─── Single collection by slug ──────────────────────────────

export function useCollection(slug: string) {
  return useQuery({
    queryKey: [...COLLECTIONS_KEY, 'slug', slug],
    queryFn: () => collectionApi.getBySlug(slug),
    enabled: !!slug,
    staleTime: 5 * 60_000,
  });
}

// ─── Homepage collections (featured + products) ─────────────

export function useHomepageCollections(productLimit = 10) {
  return useQuery({
    queryKey: [...COLLECTIONS_KEY, 'homepage', productLimit],
    queryFn: () => collectionApi.getHomepage(productLimit),
    staleTime: 5 * 60_000,
  });
}

// ─── Admin Mutations ────────────────────────────────────────

export function useCreateCollection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCollectionRequest) => collectionApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COLLECTIONS_KEY });
      toast.success('Collection created');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to create collection');
    },
  });
}

export function useUpdateCollection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<CreateCollectionRequest> }) =>
      collectionApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COLLECTIONS_KEY });
      toast.success('Collection updated');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to update collection');
    },
  });
}

export function useDeleteCollection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => collectionApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COLLECTIONS_KEY });
      toast.success('Collection deleted');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to delete collection');
    },
  });
}

export function useRefreshCollection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => collectionApi.refresh(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COLLECTIONS_KEY });
      toast.success('Collection refreshed');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to refresh collection');
    },
  });
}

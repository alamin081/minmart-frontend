/**
 * useCollections — Hooks for collection data fetching
 */
'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  collectionApi,
  type Collection,
  type HomepageCollection,
  type CreateCollectionRequest,
} from '@/lib/api/collection.api';

// ─── Homepage collections ───────────────────────────────────

export function useHomepageCollections(productLimit = 10) {
  const [data, setData] = useState<HomepageCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await collectionApi.getHomepage(productLimit);
        if (!cancelled) setData(result);
      } catch (err: any) {
        if (!cancelled) setError(err.message || 'Failed to fetch collections');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [productLimit]);

  return { data, loading, error };
}

// ─── All collections ────────────────────────────────────────

export function useCollections() {
  const [data, setData] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const result = await collectionApi.getAll();
      setData(result);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { data, loading, error, refetch: fetch };
}

// ─── Single collection by slug ──────────────────────────────

export function useCollection(slug: string) {
  const [data, setData] = useState<Collection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const result = await collectionApi.getBySlug(slug);
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      } catch (err: any) {
        if (!cancelled) setError(err.message || 'Collection not found');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [slug]);

  return { data, loading, error };
}

// ─── Admin CRUD ─────────────────────────────────────────────

export function useCollectionAdmin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = useCallback(async (data: CreateCollectionRequest) => {
    setLoading(true);
    setError(null);
    try {
      const result = await collectionApi.create(data);
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to create');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const update = useCallback(async (id: number, data: Partial<CreateCollectionRequest>) => {
    setLoading(true);
    setError(null);
    try {
      const result = await collectionApi.update(id, data);
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to update');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const remove = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      await collectionApi.delete(id);
    } catch (err: any) {
      setError(err.message || 'Failed to delete');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      return await collectionApi.refresh(id);
    } catch (err: any) {
      setError(err.message || 'Failed to refresh');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { create, update, remove, refresh, loading, error };
}

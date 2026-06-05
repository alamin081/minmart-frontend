/**
 * ============================================================
 * useProductTags Hook — Manage product tags with API integration
 * ============================================================
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { tagApi, type TagCount, type ProductTag } from '@/lib/api/tag.api';

interface UseProductTagsOptions {
  productId?: number;
  autoFetch?: boolean;
}

interface UseProductTagsReturn {
  /** Tags on the current product */
  productTags: string[];
  /** All unique tags with counts */
  allTags: TagCount[];
  /** Loading state */
  loading: boolean;
  /** Error message */
  error: string | null;
  /** Add tags to the product */
  addTags: (tags: string[]) => Promise<void>;
  /** Remove a tag from the product */
  removeTag: (tag: string) => Promise<void>;
  /** Replace all tags on the product */
  replaceTags: (tags: string[]) => Promise<void>;
  /** Toggle a tag (add if absent, remove if present) */
  toggleTag: (tag: string) => Promise<void>;
  /** Refresh tags from server */
  refresh: () => Promise<void>;
}

export function useProductTags(options: UseProductTagsOptions = {}): UseProductTagsReturn {
  const { productId, autoFetch = true } = options;
  const [productTags, setProductTags] = useState<string[]>([]);
  const [allTags, setAllTags] = useState<TagCount[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProductTags = useCallback(async () => {
    if (!productId) return;
    try {
      const tags = await tagApi.getProductTags(productId);
      setProductTags(tags.map(t => t.tag));
    } catch (err: any) {
      setError(err.message || 'Failed to fetch product tags');
    }
  }, [productId]);

  const fetchAllTags = useCallback(async () => {
    try {
      const tags = await tagApi.getAllTags();
      setAllTags(tags);
    } catch (err: any) {
      // Non-critical — don't set error
      console.warn('Failed to fetch all tags:', err.message);
    }
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    await Promise.all([fetchProductTags(), fetchAllTags()]);
    setLoading(false);
  }, [fetchProductTags, fetchAllTags]);

  useEffect(() => {
    if (autoFetch) {
      refresh();
    }
  }, [autoFetch, productId]); // eslint-disable-line react-hooks/exhaustive-deps

  const addTags = useCallback(async (tags: string[]) => {
    if (!productId) return;
    setLoading(true);
    setError(null);
    try {
      // Optimistic update
      setProductTags(prev => [...new Set([...prev, ...tags])]);
      await tagApi.addTags(productId, tags);
      await fetchProductTags();
    } catch (err: any) {
      setError(err.message || 'Failed to add tags');
      await fetchProductTags(); // Revert
    } finally {
      setLoading(false);
    }
  }, [productId, fetchProductTags]);

  const removeTag = useCallback(async (tag: string) => {
    if (!productId) return;
    setLoading(true);
    setError(null);
    try {
      // Optimistic update
      setProductTags(prev => prev.filter(t => t !== tag));
      await tagApi.removeTag(productId, tag);
    } catch (err: any) {
      setError(err.message || 'Failed to remove tag');
      await fetchProductTags(); // Revert
    } finally {
      setLoading(false);
    }
  }, [productId, fetchProductTags]);

  const replaceTags = useCallback(async (tags: string[]) => {
    if (!productId) return;
    setLoading(true);
    setError(null);
    try {
      setProductTags(tags);
      await tagApi.replaceTags(productId, tags);
    } catch (err: any) {
      setError(err.message || 'Failed to replace tags');
      await fetchProductTags(); // Revert
    } finally {
      setLoading(false);
    }
  }, [productId, fetchProductTags]);

  const toggleTag = useCallback(async (tag: string) => {
    if (productTags.includes(tag)) {
      await removeTag(tag);
    } else {
      await addTags([tag]);
    }
  }, [productTags, addTags, removeTag]);

  return {
    productTags,
    allTags,
    loading,
    error,
    addTags,
    removeTag,
    replaceTags,
    toggleTag,
    refresh,
  };
}

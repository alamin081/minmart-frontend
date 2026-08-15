/**
 * useCategoryTree — Tree state management hook
 * Manages: expansion, search, filtering, visibility, highlight
 */
'use client';

import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '@/lib/api/category.api';
import { categoryKeys } from './categoryKeys';
import {
  collectAllIds,
  searchTree,
  computeVisibleIds,
  computeStats,
  flattenTree,
  getAncestorIds,
} from '../utils/category.utils';
import { TREE_STALE_TIME_MS, HIGHLIGHT_DURATION_MS } from '../constants/category.constants';
import type { CategoryTreeNode, CategoryStats, CategoryFilterStatus } from '../types/category.types';

export function useCategoryTreeData() {
  return useQuery({
    queryKey: categoryKeys.tree(),
    queryFn: () => categoryApi.getTree() as Promise<CategoryTreeNode[]>,
    staleTime: TREE_STALE_TIME_MS,
    retry: (count, error: { status?: number }) => {
      if (error.status && error.status >= 400 && error.status < 500) return false;
      return count < 1;
    },
  });
}

export function useCategoryTreeState(tree: CategoryTreeNode[]) {
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<CategoryFilterStatus>('all');
  const [highlightId, setHighlightId] = useState<number | null>(null);
  const highlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Computed: matched IDs from search
  const filteredIds = useMemo(
    () => searchTree(tree, searchQuery),
    [tree, searchQuery],
  );

  // Computed: visible IDs (matched + ancestors)
  const visibleIds = useMemo(
    () => (searchQuery ? computeVisibleIds(tree, filteredIds) : collectAllIds(tree)),
    [tree, searchQuery, filteredIds],
  );

  // Computed: stats from tree
  const stats: CategoryStats = useMemo(() => computeStats(tree), [tree]);

  // Status-filtered tree
  const filteredTree = useMemo(() => {
    if (filterStatus === 'all') return tree;
    const filterNode = (nodes: CategoryTreeNode[]): CategoryTreeNode[] =>
      nodes
        .map((n) => ({
          ...n,
          children: filterNode(n.children),
        }))
        .filter((n) => {
          if (filterStatus === 'active') return n.is_active || n.children.length > 0;
          if (filterStatus === 'inactive') return !n.is_active || n.children.length > 0;
          if (filterStatus === 'featured') return n.is_featured || n.children.length > 0;
          return true;
        });
    return filterNode(tree);
  }, [tree, filterStatus]);

  // Count of filtered results for display
  const filteredCount = useMemo(() => {
    if (!searchQuery) return null;
    return filteredIds.size;
  }, [searchQuery, filteredIds]);

  const toggleExpand = useCallback((id: number) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const expandAll = useCallback(() => {
    setExpandedIds(collectAllIds(tree));
  }, [tree]);

  const collapseAll = useCallback(() => {
    setExpandedIds(new Set());
  }, []);

  // When search changes, auto-expand ancestors of matches
  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
      if (query.trim()) {
        const matches = searchTree(tree, query);
        const toExpand = new Set<number>();
        for (const id of matches) {
          const ancestors = getAncestorIds(tree, id);
          for (const a of ancestors) toExpand.add(a);
        }
        setExpandedIds(toExpand);
      }
    },
    [tree],
  );

  // Highlight a node temporarily (after create/edit)
  const highlightNode = useCallback((id: number) => {
    if (highlightTimer.current) clearTimeout(highlightTimer.current);
    setHighlightId(id);
    // Auto-expand ancestors so the node is visible
    const ancestors = getAncestorIds(tree, id);
    setExpandedIds((prev) => {
      const next = new Set(prev);
      for (const a of ancestors) next.add(a);
      return next;
    });
    highlightTimer.current = setTimeout(() => {
      setHighlightId(null);
    }, HIGHLIGHT_DURATION_MS);
  }, [tree]);

  // Cleanup timer
  useEffect(() => {
    return () => {
      if (highlightTimer.current) clearTimeout(highlightTimer.current);
    };
  }, []);

  return {
    expandedIds,
    searchQuery,
    filteredIds,
    visibleIds,
    filteredTree,
    filteredCount,
    stats,
    filterStatus,
    highlightId,
    toggleExpand,
    expandAll,
    collapseAll,
    setSearch: handleSearch,
    setFilterStatus,
    highlightNode,
  };
}

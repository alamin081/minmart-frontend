'use client';

import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '@/lib/api/category.api';
import type { Category } from '@/types/product.types';

// Helper function to recursively aggregate product counts bottom-up
export function aggregateProductCounts(nodes: Category[]): number {
  let total = 0;
  nodes.forEach((node) => {
    const ownCount = node.productCount ?? 0;
    const childrenCount = node.children && node.children.length > 0
      ? aggregateProductCounts(node.children)
      : 0;
    node.productCount = ownCount + childrenCount;
    total += node.productCount;
  });
  return total;
}

// Helper function to build category tree on client side using materialized paths
export function buildClientCategoryTree(categories: Category[]): Category[] {
  if (categories.length === 0) return [];

  // Check if the backend already returned a nested tree (children populated)
  const alreadyNested = categories.some(
    (c) => c.children && c.children.length > 0,
  );

  if (alreadyNested) {
    // Backend returned a proper tree — just aggregate counts and sort
    aggregateProductCounts(categories);
    const sortNodes = (nodes: Category[]) => {
      nodes.sort((a, b) => (a.sort_order - b.sort_order) || a.name.localeCompare(b.name));
      nodes.forEach((n) => {
        if (n.children && n.children.length > 0) sortNodes(n.children);
      });
    };
    sortNodes(categories);
    return categories;
  }

  // Flat list fallback: build tree from materialized paths
  const pathMap = new Map<string, Category & { children: Category[] }>();
  const roots: Category[] = [];

  // 1. Create copy and initialize children array
  categories.forEach((cat) => {
    if (cat.path) {
      pathMap.set(cat.path, {
        ...cat,
        children: [],
      });
    }
  });

  // 2. Build parent-child relationships using substring matches on the path
  categories.forEach((cat) => {
    if (!cat.path) return;
    const node = pathMap.get(cat.path);
    if (!node) return;

    const lastSlashIdx = cat.path.lastIndexOf('/');
    if (lastSlashIdx === -1) {
      roots.push(node);
    } else {
      const parentPath = cat.path.substring(0, lastSlashIdx);
      const parent = pathMap.get(parentPath);
      if (parent) {
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    }
  });

  // 3. Aggregate product counts bottom-up
  aggregateProductCounts(roots);

  // 4. Sort nodes at each level by sort_order, then alphabetically by name
  const sortNodes = (nodes: Category[]) => {
    nodes.sort((a, b) => (a.sort_order - b.sort_order) || a.name.localeCompare(b.name));
    nodes.forEach((n) => {
      if (n.children && n.children.length > 0) {
        sortNodes(n.children);
      }
    });
  };

  sortNodes(roots);
  return roots;
}

export function useCategoryTree() {
  return useQuery({
    queryKey: ['categories', 'tree', { includeProductCount: true }],
    queryFn: async () => {
      const flatList = await categoryApi.getTree(true);
      return buildClientCategoryTree(flatList);
    },
    staleTime: 5 * 60_000, // 5 minutes cache staleTime
  });
}

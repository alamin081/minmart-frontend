/**
 * Category Tree Utilities — Pure helper functions
 * Re-exports core utils from catalog module + adds storefront-specific helpers
 *
 * The storefront uses the `Category` type from product.types where `children`
 * is optional (children?: Category[]). The admin module uses `CategoryTreeNode`
 * where children is always present. Both sets of utilities coexist here.
 */

import type { Category } from '@/types/product.types';
import type { CategoryTreeNode, CategoryStats } from '@/modules/catalog/types/category.types';

// ── Re-export core utils (admin — CategoryTreeNode) ──────
export {
  flattenTree,
  collectAllIds,
  getAncestorIds,
  findNodeById,
  searchTree,
  computeVisibleIds,
  computeStats,
  highlightText,
  getDescendantIds,
} from '@/modules/catalog/utils/category.utils';


// ═══════════════════════════════════════════════════════════
// STOREFRONT UTILITIES (work with Category type)
// ═══════════════════════════════════════════════════════════

/**
 * Get all descendant IDs of a category (including itself).
 * Recursively collects IDs from the entire subtree.
 *
 * Example:
 *   Fresh (id: 1)
 *     Fresh Vegetables (id: 2)
 *       Leafy (id: 5)
 *     Fresh Fruits (id: 3)
 *
 *   getAllDescendantIds(fresh) => [1, 2, 5, 3]
 */
export function getAllDescendantIds(category: Category): number[] {
  const ids: number[] = [category.id];
  if (category.children && category.children.length > 0) {
    for (const child of category.children) {
      ids.push(...getAllDescendantIds(child));
    }
  }
  return ids;
}

/**
 * Find a category node by ID in a nested tree (storefront Category type).
 * Recursively searches all levels.
 */
export function findCategoryInTree(
  tree: Category[],
  id: number,
): Category | undefined {
  for (const node of tree) {
    if (node.id === id) return node;
    if (node.children && node.children.length > 0) {
      const found = findCategoryInTree(node.children, id);
      if (found) return found;
    }
  }
  return undefined;
}

/**
 * Find a category by slug in the tree (any level).
 */
export function findCategoryBySlug(
  tree: Category[],
  slug: string,
): Category | undefined {
  for (const node of tree) {
    if (node.slug === slug) return node;
    if (node.children && node.children.length > 0) {
      const found = findCategoryBySlug(node.children, slug);
      if (found) return found;
    }
  }
  return undefined;
}

/**
 * Get the ancestor path from root to a target category ID.
 * Returns an array of categories: [root, ..., parent, target]
 * Useful for rendering breadcrumbs.
 */
export function getCategoryPath(
  tree: Category[],
  targetId: number,
): Category[] {
  for (const node of tree) {
    if (node.id === targetId) return [node];
    if (node.children && node.children.length > 0) {
      const childPath = getCategoryPath(node.children, targetId);
      if (childPath.length > 0) {
        return [node, ...childPath];
      }
    }
  }
  return [];
}

/**
 * Find the L1 root category that contains a given category ID.
 */
export function findRootCategoryFor(
  tree: Category[],
  categoryId: number,
): Category | undefined {
  for (const root of tree) {
    if (root.id === categoryId) return root;
    const found = findCategoryInTree(root.children || [], categoryId);
    if (found) return root;
  }
  return undefined;
}


// ═══════════════════════════════════════════════════════════
// ADMIN UTILITIES (work with CategoryTreeNode type)
// ═══════════════════════════════════════════════════════════

// ── Depth-based indentation ──────────────────────────────

/** Return Tailwind padding class for tree indentation */
export function getNodeDepthStyle(level: number): string {
  switch (level) {
    case 1: return 'pl-0';
    case 2: return 'pl-6';
    case 3: return 'pl-12';
    case 4: return 'pl-[72px]';
    default: return `pl-[${Math.min(level - 1, 6) * 24}px]`;
  }
}

/** Get indentation in pixels for a given depth */
export function getIndentPx(depth: number): number {
  return depth * 24;
}

// ── Ancestor path tracking ───────────────────────────────

/**
 * Build an array of booleans indicating whether each ancestor
 * at each depth level is the last sibling in its parent.
 * Used by connector lines to know where to draw vertical continuation lines.
 */
export function buildAncestorIsLastPath(
  node: CategoryTreeNode,
  tree: CategoryTreeNode[],
): boolean[] {
  const path: boolean[] = [];

  const findPath = (
    nodes: CategoryTreeNode[],
    targetId: number,
    currentPath: boolean[],
  ): boolean[] | null => {
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const isLast = i === nodes.length - 1;

      if (n.id === targetId) {
        return [...currentPath, isLast];
      }

      if (n.children.length > 0) {
        const result = findPath(n.children, targetId, [...currentPath, isLast]);
        if (result) return result;
      }
    }
    return null;
  };

  return findPath(tree, node.id, []) || path;
}

// ── Search with slug matching ────────────────────────────

/**
 * Enhanced search matching both name and slug (case-insensitive)
 */
export function searchTreeEnhanced(
  tree: CategoryTreeNode[],
  query: string,
): { matchedIds: Set<number>; ancestorIds: Set<number> } {
  const matchedIds = new Set<number>();
  const ancestorIds = new Set<number>();

  if (!query.trim()) return { matchedIds, ancestorIds };

  const q = query.toLowerCase();

  const walk = (nodes: CategoryTreeNode[], ancestors: number[]) => {
    for (const n of nodes) {
      const nameMatch = n.name.toLowerCase().includes(q);
      const slugMatch = n.slug.toLowerCase().includes(q);

      if (nameMatch || slugMatch) {
        matchedIds.add(n.id);
        for (const aid of ancestors) {
          ancestorIds.add(aid);
        }
      }

      if (n.children.length > 0) {
        walk(n.children, [...ancestors, n.id]);
      }
    }
  };

  walk(tree, []);
  return { matchedIds, ancestorIds };
}

// ── Filter tree by status ────────────────────────────────

export type TreeFilterPredicate = (node: CategoryTreeNode) => boolean;

/**
 * Filter tree nodes, keeping ancestors of matching nodes visible.
 */
export function filterTree(
  nodes: CategoryTreeNode[],
  predicate: TreeFilterPredicate,
): CategoryTreeNode[] {
  return nodes
    .map((n) => ({
      ...n,
      children: filterTree(n.children, predicate),
    }))
    .filter((n) => predicate(n) || n.children.length > 0);
}

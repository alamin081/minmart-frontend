/**
 * Category Tree Utilities — Pure helper functions
 * Re-exports core utils from catalog module + adds tree-specific helpers
 */

import type { CategoryTreeNode, CategoryStats } from '@/modules/catalog/types/category.types';

// ── Re-export core utils ─────────────────────────────────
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

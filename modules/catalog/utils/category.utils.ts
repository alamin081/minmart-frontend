/**
 * Category Utilities — Pure functions, fully typed
 * All functions are max 30 lines, testable, no side effects.
 */

import type {
  CategoryTreeNode,
  CategoryStats,
  CategoryFormValues,
  CreateCategoryDto,
  UpdateCategoryDto,
} from '../types/category.types';
import { MAX_CATEGORY_DEPTH } from '../constants/category.constants';

// ── Slug Generation ──────────────────────────────────────

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

// ── Tree Traversal ───────────────────────────────────────

/** Flatten a tree into a flat array */
export function flattenTree(nodes: CategoryTreeNode[]): CategoryTreeNode[] {
  const result: CategoryTreeNode[] = [];
  const walk = (list: CategoryTreeNode[]) => {
    for (const node of list) {
      result.push(node);
      if (node.children.length > 0) walk(node.children);
    }
  };
  walk(nodes);
  return result;
}

/** Collect all IDs in a tree */
export function collectAllIds(nodes: CategoryTreeNode[]): Set<number> {
  const ids = new Set<number>();
  const walk = (list: CategoryTreeNode[]) => {
    for (const node of list) {
      ids.add(node.id);
      if (node.children.length > 0) walk(node.children);
    }
  };
  walk(nodes);
  return ids;
}

/** Collect all descendant IDs of a node */
export function getDescendantIds(node: CategoryTreeNode): Set<number> {
  const ids = new Set<number>();
  const walk = (children: CategoryTreeNode[]) => {
    for (const child of children) {
      ids.add(child.id);
      if (child.children.length > 0) walk(child.children);
    }
  };
  walk(node.children);
  return ids;
}

/** Find a node by ID in the tree */
export function findNodeById(
  nodes: CategoryTreeNode[],
  id: number,
): CategoryTreeNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children.length > 0) {
      const found = findNodeById(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

/** Get ancestor IDs for a node (walk up via parent_id) */
export function getAncestorIds(
  allNodes: CategoryTreeNode[],
  targetId: number,
): Set<number> {
  const ancestors = new Set<number>();
  const flat = flattenTree(allNodes);
  let current = flat.find((n) => n.id === targetId);

  while (current?.parent_id) {
    ancestors.add(current.parent_id);
    current = flat.find((n) => n.id === current!.parent_id);
  }

  return ancestors;
}

// ── Stats Computation ────────────────────────────────────

export function computeStats(tree: CategoryTreeNode[]): CategoryStats {
  const stats: CategoryStats = {
    total: 0,
    active: 0,
    inactive: 0,
    featured: 0,
    byLevel: { 1: 0, 2: 0, 3: 0, 4: 0 },
  };

  const walk = (nodes: CategoryTreeNode[]) => {
    for (const n of nodes) {
      stats.total++;
      if (n.is_active) stats.active++;
      else stats.inactive++;
      if (n.is_featured) stats.featured++;
      const lvl = n.level ?? 1;
      stats.byLevel[lvl] = (stats.byLevel[lvl] || 0) + 1;
      if (n.children.length > 0) walk(n.children);
    }
  };

  walk(tree);
  return stats;
}

// ── Search / Filter ──────────────────────────────────────

/** Returns IDs of nodes matching the query (case-insensitive) */
export function searchTree(
  tree: CategoryTreeNode[],
  query: string,
): Set<number> {
  const matches = new Set<number>();
  if (!query.trim()) return matches;

  const q = query.toLowerCase();
  const walk = (nodes: CategoryTreeNode[]) => {
    for (const n of nodes) {
      if (n.name.toLowerCase().includes(q)) matches.add(n.id);
      if (n.children.length > 0) walk(n.children);
    }
  };

  walk(tree);
  return matches;
}

/**
 * Compute visible IDs = matched nodes + all their ancestors.
 * This ensures parent nodes show when a deep child matches.
 */
export function computeVisibleIds(
  tree: CategoryTreeNode[],
  matchedIds: Set<number>,
): Set<number> {
  const visible = new Set<number>(matchedIds);
  for (const id of matchedIds) {
    const ancestors = getAncestorIds(tree, id);
    for (const aid of ancestors) visible.add(aid);
  }
  return visible;
}

// ── Circular Reference Check ─────────────────────────────

/** IDs that CANNOT be selected as parent for `editingId` */
export function getDisabledParentIds(
  tree: CategoryTreeNode[],
  editingId: number | null,
): Set<number> {
  const disabled = new Set<number>();

  if (editingId !== null) {
    // Cannot select self
    disabled.add(editingId);
    // Cannot select any descendant
    const node = findNodeById(tree, editingId);
    if (node) {
      const descendants = getDescendantIds(node);
      for (const d of descendants) disabled.add(d);
    }
  }

  // Cannot select L4 nodes as parent (would exceed max depth)
  const flat = flattenTree(tree);
  for (const n of flat) {
    if ((n.level ?? 1) >= MAX_CATEGORY_DEPTH) {
      disabled.add(n.id);
    }
  }

  return disabled;
}

/** Calculate what level a category would be at under a given parent */
export function calculateLevel(
  tree: CategoryTreeNode[],
  parentId: number | null,
): number {
  if (parentId === null) return 1;
  const parent = findNodeById(tree, parentId);
  return parent ? (parent.level ?? 1) + 1 : 1;
}

/** Calculate the path for a category under a given parent */
export function calculatePath(
  tree: CategoryTreeNode[],
  parentId: number | null,
  slug: string,
): string {
  if (parentId === null) return slug;
  const parent = findNodeById(tree, parentId);
  return parent ? `${parent.path || parent.slug}/${slug}` : slug;
}

// ── Form ↔ DTO Conversion ────────────────────────────────

export function formValuesToCreateDto(
  values: CategoryFormValues,
): CreateCategoryDto {
  return {
    name: values.name.trim(),
    slug: values.slug.trim() || undefined,
    description: values.description.trim() || undefined,
    parent_id: values.parentId !== undefined && values.parentId !== null ? Number(values.parentId) : null,
    is_active: values.isActive,
    sort_order: values.sortOrder !== undefined ? Number(values.sortOrder) : 0,
    icon: values.icon.trim() || undefined,
    image_url: values.imageUrl.trim() || undefined,
    banner_image: values.bannerImage.trim() || undefined,
    theme_color: values.themeColor.trim() || undefined,
    is_featured: values.isFeatured,
    show_in_homepage: values.showInHomepage,
    show_in_menu: values.showInMenu,
    seo_title: values.seoTitle.trim() || undefined,
    seo_description: values.seoDescription.trim() || undefined,
    seo_keywords: values.seoKeywords.trim() || undefined,
  };
}

export function formValuesToUpdateDto(
  values: CategoryFormValues,
): UpdateCategoryDto {
  return formValuesToCreateDto(values);
}

export function categoryToFormValues(
  cat: CategoryTreeNode,
): CategoryFormValues {
  return {
    name: cat.name,
    slug: cat.slug,
    description: cat.description ?? '',
    parentId: cat.parent_id ?? undefined,
    isActive: cat.is_active,
    sortOrder: cat.sort_order,
    icon: cat.icon ?? '',
    imageUrl: cat.image_url ?? '',
    bannerImage: cat.banner_image ?? '',
    themeColor: cat.theme_color ?? '',
    isFeatured: cat.is_featured,
    showInHomepage: cat.show_in_homepage,
    showInMenu: cat.show_in_menu,
    seoTitle: cat.seo_title ?? '',
    seoDescription: cat.seo_description ?? '',
    seoKeywords: cat.seo_keywords ?? '',
  };
}

// ── Text Highlight ───────────────────────────────────────

export interface HighlightSegment {
  text: string;
  highlighted: boolean;
}

/** Split text into highlighted/non-highlighted segments */
export function highlightText(
  text: string,
  query: string,
): HighlightSegment[] {
  if (!query.trim()) return [{ text, highlighted: false }];

  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);

  return parts
    .filter((p) => p.length > 0)
    .map((p) => ({
      text: p,
      highlighted: p.toLowerCase() === query.toLowerCase(),
    }));
}

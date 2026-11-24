import type { Category } from '@/types/product.types';

/**
 * Recursively aggregate product counts bottom-up on a category tree.
 */
export function aggregateProductCounts(nodes: Category[]): number {
  let total = 0;
  nodes.forEach((node) => {
    const ownCount = node.productCount ?? 0;
    const childrenCount =
      node.children && node.children.length > 0
        ? aggregateProductCounts(node.children)
        : 0;
    node.productCount = ownCount + childrenCount;
    total += node.productCount;
  });
  return total;
}

/**
 * Normalize a category list or nested tree into a sorted tree with bottom-up
 * aggregated product counts. Safe to run in both Server Components and Client Hooks.
 */
export function buildClientCategoryTree(categories: Category[]): Category[] {
  if (categories.length === 0) return [];

  const alreadyNested = categories.some(
    (c) => c.children && c.children.length > 0,
  );

  if (alreadyNested) {
    const cloneTree = (nodes: Category[]): Category[] =>
      nodes.map((node) => ({
        ...node,
        children: node.children ? cloneTree(node.children) : [],
      }));
    const cloned = cloneTree(categories);
    aggregateProductCounts(cloned);
    const sortNodes = (nodes: Category[]) => {
      nodes.sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
      nodes.forEach((n) => {
        if (n.children && n.children.length > 0) sortNodes(n.children);
      });
    };
    sortNodes(cloned);
    return cloned;
  }

  const pathMap = new Map<string, Category & { children: Category[] }>();
  const roots: Category[] = [];

  categories.forEach((cat) => {
    if (cat.path) {
      pathMap.set(cat.path, {
        ...cat,
        children: [],
      });
    }
  });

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

  aggregateProductCounts(roots);

  const sortNodes = (nodes: Category[]) => {
    nodes.sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
    nodes.forEach((n) => {
      if (n.children && n.children.length > 0) {
        sortNodes(n.children);
      }
    });
  };

  sortNodes(roots);
  return roots;
}

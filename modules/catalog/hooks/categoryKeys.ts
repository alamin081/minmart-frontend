/**
 * Query Key Factory — consistent keys for cache invalidation
 */

export const categoryKeys = {
  all: ['categories'] as const,
  tree: () => [...categoryKeys.all, 'tree'] as const,
  detail: (id: number) => [...categoryKeys.all, 'detail', id] as const,
  breadcrumbs: (id: number) => [...categoryKeys.all, 'breadcrumbs', id] as const,
};

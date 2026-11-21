'use client';

import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '@/lib/api/category.api';
import {
  aggregateProductCounts,
  buildClientCategoryTree,
} from '@/lib/utils/category-tree';

export { aggregateProductCounts, buildClientCategoryTree };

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

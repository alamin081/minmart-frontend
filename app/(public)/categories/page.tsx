import type { Metadata } from 'next';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createQueryClient } from '@/lib/query/query-client';
import { fetchServerCategoryTree } from '@/lib/api/server-fetch';
import { CategoriesPageClient } from '@/components/categories/CategoriesPageClient';

export const metadata: Metadata = {
  title: 'Shop by Category — MinMart',
  description: 'Explore all fresh grocery and household product categories on MinMart.',
  openGraph: {
    title: 'Shop by Category — MinMart',
    description: 'Explore all fresh grocery and household product categories on MinMart.',
    type: 'website',
  },
};

export default async function CategoriesPage() {
  const queryClient = createQueryClient();
  const categories = await fetchServerCategoryTree(false);

  if (categories) {
    queryClient.setQueryData(
      ['categories', 'tree', { includeProductCount: false }],
      categories,
    );
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <CategoriesPageClient />
    </HydrationBoundary>
  );
}

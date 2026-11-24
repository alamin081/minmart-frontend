/**
 * ============================================================
 * Home Page — Server Component Shell + Shared Redis SSR Hydration
 * ============================================================
 * Prefetches public homepage data from NestJS (backed by Redis B cache)
 * and hydrates TanStack Query on the client so there is no duplicate
 * initial fetch waterfall while preserving full SEO & interactivity.
 */

import type { Metadata } from 'next';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createQueryClient } from '@/lib/query/query-client';
import {
  fetchServerCategoryTree,
  fetchServerHomepageCollections,
  fetchServerHomepageLayouts,
  fetchServerPublicBanners,
} from '@/lib/api/server-fetch';
import { HomePageClient } from '@/components/homepage/HomePageClient';
import { buildClientCategoryTree } from '@/lib/utils/category-tree';

export const metadata: Metadata = {
  title: 'MinMart — Fresh Groceries Delivered Fast',
  description:
    'Order fresh vegetables, groceries, daily essentials, and household items online from MinMart with fast delivery across Bangladesh.',
  openGraph: {
    title: 'MinMart — Fresh Groceries Delivered Fast',
    description:
      'Shop fresh groceries, daily essentials, and exclusive deals on MinMart.',
    type: 'website',
  },
};

export default async function HomePage() {
  const queryClient = createQueryClient();

  const [layouts, banners, categories, collections] = await Promise.all([
    fetchServerHomepageLayouts(),
    fetchServerPublicBanners(),
    fetchServerCategoryTree(true),
    fetchServerHomepageCollections(10),
  ]);

  if (layouts) {
    queryClient.setQueryData(['homepage-layouts', 'public'], layouts);
  }
  if (banners) {
    queryClient.setQueryData(['promo-banners', 'homepage'], banners);
  }
  if (categories) {
    queryClient.setQueryData(
      ['categories', 'tree', { includeProductCount: true }],
      buildClientCategoryTree(categories),
    );
  }
  if (collections) {
    queryClient.setQueryData(['collections', 'homepage', 10], collections);
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomePageClient />
    </HydrationBoundary>
  );
}

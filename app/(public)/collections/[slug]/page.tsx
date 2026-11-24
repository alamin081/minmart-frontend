import type { Metadata } from 'next';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createQueryClient } from '@/lib/query/query-client';
import { fetchServerCollectionBySlug } from '@/lib/api/server-fetch';
import { CollectionDetailClient } from '@/components/collections/CollectionDetailClient';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = await fetchServerCollectionBySlug(slug);

  if (!collection) {
    return {
      title: 'Collection — MinMart',
      description: 'Browse curated grocery collections on MinMart.',
    };
  }

  return {
    title: `${collection.name} — MinMart`,
    description: collection.description || `Shop ${collection.name} collection on MinMart.`,
    openGraph: {
      title: `${collection.name} — MinMart`,
      description: collection.description || `Shop ${collection.name} collection on MinMart.`,
      type: 'website',
    },
  };
}

export default async function CollectionDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const queryClient = createQueryClient();
  const collection = await fetchServerCollectionBySlug(slug);

  if (collection) {
    queryClient.setQueryData(['collections', 'slug', slug], collection);
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <CollectionDetailClient slug={slug} />
    </HydrationBoundary>
  );
}

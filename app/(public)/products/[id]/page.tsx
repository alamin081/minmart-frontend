import type { Metadata } from 'next';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createQueryClient } from '@/lib/query/query-client';
import {
  fetchServerProductById,
  fetchServerProductDisplay,
} from '@/lib/api/server-fetch';
import { ProductDetailClient } from '@/modules/products/components/ProductDetailClient';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id: rawId } = await params;
  const id = Number(rawId);
  const product = await fetchServerProductById(id);

  if (!product) {
    return {
      title: 'Product Not Found — MinMart',
      description: 'Browse fresh groceries and daily essentials on MinMart.',
    };
  }

  const title = product.meta_title || `${product.name} — MinMart`;
  const description =
    product.meta_description ||
    (product.description ? product.description.slice(0, 160) : `Buy ${product.name} online at MinMart with fast delivery.`);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  const queryClient = createQueryClient();

  if (Number.isInteger(id) && id > 0) {
    const [product, displayConfig] = await Promise.all([
      fetchServerProductById(id),
      fetchServerProductDisplay(id),
    ]);
    if (product) {
      queryClient.setQueryData(['products', 'detail', id], product);
    }
    if (displayConfig) {
      queryClient.setQueryData(['product-display', id, 'public'], displayConfig);
    }
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProductDetailClient productId={id} />
    </HydrationBoundary>
  );
}

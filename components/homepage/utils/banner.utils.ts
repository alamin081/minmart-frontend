import type { PromoBanner } from '@/types/promo-banner.types';
import { env } from '@/config/env';
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

/**
 * Resolves the server raw image url or returns the CDN absolute url.
 */
export function resolveImageUrl(banner: PromoBanner): string | null {
  if (!banner.image_url) return null;
  return `${env.BACKEND_DIRECT_URL}/promo-banners/${banner.id}/raw`;
}

/**
 * Common handler for banner click routing to categories/products/collections/external links.
 */
export function handleBannerClick(banner: PromoBanner, router: AppRouterInstance) {
  switch (banner.target_type) {
    case 'collection':
      if (banner.collection_id) router.push(`/collections/${banner.collection_id}`);
      break;
    case 'category':
      if (banner.category_id) router.push(`/categories/${banner.category_id}`);
      break;
    case 'product':
      if (banner.product_id) router.push(`/products/${banner.product_id}`);
      break;
    case 'external_url':
      if (banner.target_url) window.open(banner.target_url, '_blank', 'noopener,noreferrer');
      break;
    case 'none':
    default:
      break;
  }
}

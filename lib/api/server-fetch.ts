/**
 * ============================================================
 * Server-Only Public Catalog Fetcher (Next.js 16 App Router)
 * ============================================================
 *
 * Strictly for PUBLIC, unauthenticated catalog endpoints (homepage layouts,
 * banners, category tree, collections, public product details, product display).
 *
 * Security & cache-separation rules:
 * - Never attaches cookies or Authorization headers.
 * - Never used for user-specific routes (cart, checkout, profile, orders, admin).
 * - Hits BACKEND_INTERNAL_URL directly inside Docker (`http://backend:3000`) so
 *   requests benefit from the shared NestJS + Redis B cache without an extra hop.
 * - Uses Next.js `next: { revalidate, tags }` with short TTLs + on-demand
 *   revalidation via `/api/revalidate`.
 */

import type { Category, Product } from '@/types/product.types';
import type { HomepageLayoutConfig } from '@/types/homepage-layout.types';
import type { PromoBanner } from '@/types/promo-banner.types';
import type { Collection, HomepageCollection } from './collection.api';

const BACKEND_INTERNAL_URL = (
  process.env.BACKEND_INTERNAL_URL || 'http://localhost:3000'
).replace(/\/$/, '');

const SERVER_FETCH_TIMEOUT_MS = 4000;

export const SERVER_CACHE_TAGS = {
  HOMEPAGE: 'homepage',
  HOMEPAGE_LAYOUTS: 'homepage-layouts',
  BANNERS: 'banners',
  CATEGORIES: 'categories',
  COLLECTIONS: 'collections',
  PRODUCTS: 'products',
  PRODUCT_DISPLAY: 'product-display',
  product: (id: number) => `product-${id}`,
  collection: (slug: string) => `collection-${slug}`,
} as const;

async function fetchPublicJson<T>(
  path: string,
  revalidate: number,
  tags: string[],
): Promise<T | null> {
  const url = `${BACKEND_INTERNAL_URL}/api/v1${path}`;
  try {
    const res = await fetch(url, {
      method: 'GET',
      credentials: 'omit',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(SERVER_FETCH_TIMEOUT_MS),
      next: { revalidate, tags },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: T } | T;
    if (json && typeof json === 'object' && 'data' in json && json.data !== undefined) {
      return json.data;
    }
    return json as T;
  } catch {
    // Graceful fallback: client TanStack Query will fetch if SSR timed out or backend is starting.
    return null;
  }
}

export function fetchServerHomepageLayouts(): Promise<HomepageLayoutConfig[] | null> {
  return fetchPublicJson<HomepageLayoutConfig[]>(
    '/homepage-layouts/public',
    120,
    [SERVER_CACHE_TAGS.HOMEPAGE_LAYOUTS, SERVER_CACHE_TAGS.HOMEPAGE],
  );
}

export function fetchServerPublicBanners(): Promise<Record<string, PromoBanner[]> | null> {
  return fetchPublicJson<Record<string, PromoBanner[]>>(
    '/promo-banners/public',
    120,
    [SERVER_CACHE_TAGS.BANNERS, SERVER_CACHE_TAGS.HOMEPAGE],
  );
}

export function fetchServerCategoryTree(includeProductCount = true): Promise<Category[] | null> {
  const qs = includeProductCount ? '?includeProductCount=true' : '';
  return fetchPublicJson<Category[]>(
    `/categories/tree${qs}`,
    180,
    [SERVER_CACHE_TAGS.CATEGORIES],
  );
}

export function fetchServerHomepageCollections(limit = 10): Promise<HomepageCollection[] | null> {
  return fetchPublicJson<HomepageCollection[]>(
    `/collections/homepage?limit=${limit}`,
    90,
    [SERVER_CACHE_TAGS.COLLECTIONS, SERVER_CACHE_TAGS.HOMEPAGE],
  );
}

export function fetchServerCollectionBySlug(slug: string): Promise<Collection | null> {
  return fetchPublicJson<Collection>(
    `/collections/${encodeURIComponent(slug)}`,
    120,
    [SERVER_CACHE_TAGS.COLLECTIONS, SERVER_CACHE_TAGS.collection(slug)],
  );
}

export function fetchServerProductById(id: number): Promise<Product | null> {
  if (!Number.isInteger(id) || id < 1) return Promise.resolve(null);
  return fetchPublicJson<Product>(
    `/products/${id}`,
    60,
    [SERVER_CACHE_TAGS.PRODUCTS, SERVER_CACHE_TAGS.product(id)],
  );
}

export function fetchServerProductDisplay(id: number): Promise<Record<string, unknown> | null> {
  if (!Number.isInteger(id) || id < 1) return Promise.resolve(null);
  return fetchPublicJson<Record<string, unknown>>(
    `/product-display/product/${id}`,
    120,
    [SERVER_CACHE_TAGS.PRODUCT_DISPLAY, SERVER_CACHE_TAGS.product(id)],
  );
}

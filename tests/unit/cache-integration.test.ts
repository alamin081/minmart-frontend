import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';

const revalidateTagMock = vi.fn();
const revalidatePathMock = vi.fn();

vi.mock('next/cache', () => ({
  revalidateTag: (...args: unknown[]) => revalidateTagMock(...args),
  revalidatePath: (...args: unknown[]) => revalidatePathMock(...args),
}));

import {
  fetchServerHomepageLayouts,
  fetchServerProductById,
} from '@/lib/api/server-fetch';
import { POST as revalidatePost } from '@/app/api/revalidate/route';
import { endSessionLocally } from '@/lib/auth/session';
import { getQueryClient } from '@/lib/query/query-client';
import { buildClientCategoryTree } from '@/lib/utils/category-tree';
import { generateIdempotencyKey } from '@/lib/api/order.api';
import type { Category } from '@/types/product.types';

describe('Wave 1 Frontend Cache Integration', () => {
  const originalFetch = global.fetch;
  const originalSecret = process.env.REVALIDATE_SECRET;

  beforeEach(() => {
    vi.clearAllMocks();
    getQueryClient().clear();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    if (originalSecret === undefined) {
      delete process.env.REVALIDATE_SECRET;
    } else {
      process.env.REVALIDATE_SECRET = originalSecret;
    }
  });

  describe('server-fetch (public SSR fetch)', () => {
    it('unwraps backend envelope, attaches Next.js revalidate tags, and sends no auth/cookies', async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          message: 'OK',
          data: [{ id: 1, title: 'Hero Top' }],
        }),
      });
      global.fetch = fetchMock as unknown as typeof fetch;

      const result = await fetchServerHomepageLayouts();

      expect(result).toEqual([{ id: 1, title: 'Hero Top' }]);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit & { next?: { revalidate: number; tags: string[] } }];
      expect(url).toContain('/homepage-layouts/public');
      expect(init.credentials).toBe('omit');
      const headers = new Headers(init.headers);
      expect(headers.get('authorization')).toBeNull();
      expect(headers.get('cookie')).toBeNull();
      expect(init.next?.revalidate).toBeGreaterThan(0);
      expect(init.next?.tags).toContain('homepage-layouts');
    });

    it('fails open (returns null) when backend is unreachable or returns HTTP 500', async () => {
      global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 500 }) as unknown as typeof fetch;
      await expect(fetchServerProductById(999)).resolves.toBeNull();

      global.fetch = vi.fn().mockRejectedValue(new Error('ECONNREFUSED')) as unknown as typeof fetch;
      await expect(fetchServerProductById(999)).resolves.toBeNull();
    });
  });

  describe('POST /api/revalidate webhook', () => {
    it('returns 503 when REVALIDATE_SECRET is not configured', async () => {
      delete process.env.REVALIDATE_SECRET;
      const req = new NextRequest('http://localhost/api/revalidate', {
        method: 'POST',
        body: JSON.stringify({ tags: ['categories'] }),
      });

      const res = await revalidatePost(req);
      expect(res.status).toBe(503);
      expect(revalidateTagMock).not.toHaveBeenCalled();
    });

    it('returns 401 when secret header is missing or mismatched', async () => {
      process.env.REVALIDATE_SECRET = 'top-secret-token';
      const req = new NextRequest('http://localhost/api/revalidate', {
        method: 'POST',
        headers: { 'x-revalidate-secret': 'wrong-secret' },
        body: JSON.stringify({ tags: ['categories'] }),
      });

      const res = await revalidatePost(req);
      expect(res.status).toBe(401);
      expect(revalidateTagMock).not.toHaveBeenCalled();
    });

    it('revalidates valid tags and paths and filters unsafe inputs', async () => {
      process.env.REVALIDATE_SECRET = 'top-secret-token';
      const req = new NextRequest('http://localhost/api/revalidate', {
        method: 'POST',
        headers: {
          'x-revalidate-secret': 'top-secret-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          tags: ['categories', 'product-169', 'bad tag;drop'],
          paths: ['/', '/products/169', 'http://evil.example/'],
        }),
      });

      const res = await revalidatePost(req);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toEqual({
        ok: true,
        revalidated: {
          tags: ['categories', 'product-169'],
          paths: ['/', '/products/169'],
        },
      });
      expect(revalidateTagMock).toHaveBeenCalledWith('categories', { expire: 0 });
      expect(revalidateTagMock).toHaveBeenCalledWith('product-169', { expire: 0 });
      expect(revalidatePathMock).toHaveBeenCalledWith('/');
      expect(revalidatePathMock).toHaveBeenCalledWith('/products/169');
    });
  });

  describe('endSessionLocally query cache isolation', () => {
    it('purges authenticated user queries on logout while retaining public catalog queries', () => {
      const qc = getQueryClient();
      qc.setQueryData(['categories', 'tree', { includeProductCount: true }], [{ id: 1 }]);
      qc.setQueryData(['products', 169], { id: 169, name: 'Rice' });
      qc.setQueryData(['orders', 'my'], [{ id: 501 }]);
      qc.setQueryData(['cart'], { items: [1] });
      qc.setQueryData(['profile'], { phone: '01700000000' });

      endSessionLocally();

      expect(qc.getQueryData(['categories', 'tree', { includeProductCount: true }])).toEqual([{ id: 1 }]);
      expect(qc.getQueryData(['products', 169])).toEqual({ id: 169, name: 'Rice' });
      expect(qc.getQueryData(['orders', 'my'])).toBeUndefined();
      expect(qc.getQueryData(['cart'])).toBeUndefined();
      expect(qc.getQueryData(['profile'])).toBeUndefined();
    });
  });

  describe('buildClientCategoryTree', () => {
    it('aggregates nested product counts without mutating the source objects', () => {
      const source = [
        {
          id: 1,
          name: 'Grocery',
          slug: 'grocery',
          sort_order: 1,
          productCount: 2,
          children: [
            { id: 2, name: 'Rice', slug: 'rice', sort_order: 2, productCount: 5, children: [] },
            { id: 3, name: 'Atta', slug: 'atta', sort_order: 1, productCount: 3, children: [] },
          ],
        },
      ] as unknown as Category[];

      const tree = buildClientCategoryTree(source);
      expect(tree[0].productCount).toBe(10);
      expect(tree[0].children?.[0].name).toBe('Atta');
      expect(source[0].productCount).toBe(2);
    });
  });

  describe('generateIdempotencyKey', () => {
    it('generates unique keys matching backend Idempotency-Key constraints', () => {
      const k1 = generateIdempotencyKey();
      const k2 = generateIdempotencyKey();
      expect(k1).not.toBe(k2);
      expect(k1).toMatch(/^[A-Za-z0-9._:-]{8,128}$/);
      expect(k2).toMatch(/^[A-Za-z0-9._:-]{8,128}$/);
    });
  });
});

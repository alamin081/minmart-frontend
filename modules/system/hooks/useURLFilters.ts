/**
 * useURLFilters — Sync filter state to URL search params
 * Enables shareable, bookmarkable filter states
 */
'use client';

import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useCallback, useMemo } from 'react';

export function useURLFilters<T extends Record<string, string | number | undefined>>(defaults: T) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filters = useMemo(() => {
    const result = { ...defaults };
    for (const key of Object.keys(defaults)) {
      const val = searchParams.get(key);
      if (val !== null) {
        if (typeof defaults[key] === 'number') {
          (result as any)[key] = Number(val) || defaults[key];
        } else {
          (result as any)[key] = val || defaults[key];
        }
      }
    }
    return result;
  }, [searchParams, defaults]);

  const setFilter = useCallback((key: string, value: string | number | undefined) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === undefined || value === '' || value === 0) {
      params.delete(key);
    } else {
      params.set(key, String(value));
    }
    // Reset page when changing filters (except for page itself)
    if (key !== 'page') {
      params.set('page', '1');
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [searchParams, router, pathname]);

  const setFilters = useCallback((updates: Partial<T>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === undefined || value === '' || value === 0) {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [searchParams, router, pathname]);

  const clearFilters = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [router, pathname]);

  const hasActiveFilters = useMemo(() => {
    return Array.from(searchParams.entries()).some(([k, v]) => k !== 'page' && v);
  }, [searchParams]);

  return { filters, setFilter, setFilters, clearFilters, hasActiveFilters };
}

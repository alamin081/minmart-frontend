/**
 * useSavedViews — Local storage-based filter preset management
 */
'use client';

import { useState, useEffect, useCallback } from 'react';

export interface SavedView {
  id: string;
  name: string;
  module: string;
  filters: Record<string, any>;
  created_at: string;
  is_default?: boolean;
}

const STORAGE_KEY = 'minmart_saved_views';

function loadViews(): SavedView[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch { return []; }
}

function persistViews(views: SavedView[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(views));
}

export function useSavedViews(module: string) {
  const [views, setViews] = useState<SavedView[]>([]);

  useEffect(() => {
    setViews(loadViews().filter((v) => v.module === module));
  }, [module]);

  const save = useCallback((name: string, filters: Record<string, any>) => {
    const all = loadViews();
    const nv: SavedView = { id: `sv_${Date.now()}`, name, module, filters, created_at: new Date().toISOString() };
    all.push(nv);
    persistViews(all);
    setViews(all.filter((v) => v.module === module));
    return nv;
  }, [module]);

  const remove = useCallback((id: string) => {
    const all = loadViews().filter((v) => v.id !== id);
    persistViews(all);
    setViews(all.filter((v) => v.module === module));
  }, [module]);

  const setDefault = useCallback((id: string) => {
    const all = loadViews().map((v) => ({ ...v, is_default: v.module === module ? v.id === id : v.is_default }));
    persistViews(all);
    setViews(all.filter((v) => v.module === module));
  }, [module]);

  const getDefault = useCallback(() => views.find((v) => v.is_default) || null, [views]);

  return { views, save, remove, setDefault, getDefault };
}

/**
 * Search API — global cross-module search
 */
import apiClient from '@/lib/api/client';
import type { SearchResult, SearchFilters } from '../types';

export const searchApi = {
  async globalSearch(q: string, page = 1, limit = 20): Promise<SearchResult> {
    const r = await apiClient.get('/search', { params: { q, page, limit } });
    return r.data.data || r.data;
  },
  async filteredSearch(filters: SearchFilters): Promise<SearchResult> {
    const r = await apiClient.get('/search/filter', { params: filters });
    return r.data.data || r.data;
  },
};

/**
 * Category Constants — Named constants, zero magic numbers
 */

/** Maximum tree depth allowed by backend */
export const MAX_CATEGORY_DEPTH = 4;

/** Indentation per level in pixels */
export const INDENT_PER_LEVEL = 24;

/** Search debounce delay in ms */
export const SEARCH_DEBOUNCE_MS = 300;

/** Highlight duration after create/edit in ms */
export const HIGHLIGHT_DURATION_MS = 3000;

/** Stale time for tree queries (5 minutes) */
export const TREE_STALE_TIME_MS = 5 * 60 * 1000;

/** SEO character limits */
export const SEO_TITLE_MAX = 60;
export const SEO_TITLE_WARN = 50;
export const SEO_DESC_MAX = 160;
export const SEO_DESC_WARN = 120;
export const DESCRIPTION_MAX = 500;

/** Level badge colors */
export const LEVEL_COLORS: Record<number, { bg: string; text: string; border: string }> = {
  1: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  2: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  3: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  4: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
};

/** Theme color presets */
export const COLOR_PRESETS = [
  { hex: '#EF4444', label: 'Red' },
  { hex: '#F97316', label: 'Orange' },
  { hex: '#EAB308', label: 'Yellow' },
  { hex: '#22C55E', label: 'Green' },
  { hex: '#3B82F6', label: 'Blue' },
  { hex: '#8B5CF6', label: 'Purple' },
  { hex: '#EC4899', label: 'Pink' },
  { hex: '#6B7280', label: 'Gray' },
] as const;

/** Form default values */
export const DEFAULT_FORM_VALUES = {
  name: '',
  slug: '',
  description: '',
  parentId: null as number | null,
  isActive: true,
  sortOrder: 0,
  icon: '',
  imageUrl: '',
  bannerImage: '',
  themeColor: '',
  isFeatured: false,
  showInHomepage: false,
  showInMenu: true,
  seoTitle: '',
  seoDescription: '',
  seoKeywords: '',
} as const;

/** Slug validation regex */
export const SLUG_REGEX = /^[a-z0-9][a-z0-9-]*[a-z0-9]$/;

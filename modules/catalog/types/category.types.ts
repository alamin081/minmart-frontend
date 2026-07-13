/**
 * Category Types — Complete TypeScript definitions
 * Zero `any` types. Uses Pick, Omit, Partial generics.
 */

export interface CategoryImage {
  id: number;
  imageType: string;
  imageUrl: string | null;
  mimeType: string;
  fileSize: number;
  sortOrder: number;
  createdAt: string;
}

// ── Core Category (flat from API) ────────────────────────

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  parent_id: number | null;
  level: number;
  path: string;
  image_url: string | null;
  icon: string | null;
  banner_image: string | null;
  theme_color: string | null;
  is_active: boolean;
  sort_order: number;
  is_featured: boolean;
  show_in_homepage: boolean;
  show_in_menu: boolean;
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  product_count?: number;
  images?: CategoryImage[];
}

// ── Tree Node (recursive children) ───────────────────────

export interface CategoryTreeNode extends Category {
  children: CategoryTreeNode[];
}

// ── API Request DTOs ─────────────────────────────────────

export interface CreateCategoryDto {
  name: string;
  slug?: string;
  description?: string;
  parent_id?: number | null;
  is_active?: boolean;
  sort_order?: number;
  icon?: string;
  image_url?: string;
  banner_image?: string;
  theme_color?: string;
  is_featured?: boolean;
  show_in_homepage?: boolean;
  show_in_menu?: boolean;
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  metadata?: Record<string, unknown>;
}

export type UpdateCategoryDto = Partial<CreateCategoryDto>;

// ── API Response DTOs ────────────────────────────────────

export interface DeleteCategoryResponse {
  message: string;
  affectedProducts: number;
}

export type CategoryBreadcrumb = Pick<
  Category,
  'id' | 'name' | 'slug' | 'level' | 'path'
>;

// ── Form Values (React Hook Form) ────────────────────────

export interface CategoryFormValues {
  name: string;
  slug: string;
  description: string;
  parentId?: number | null;
  isActive: boolean;
  sortOrder: number;
  icon: string;
  imageUrl: string;
  bannerImage: string;
  themeColor: string;
  isFeatured: boolean;
  showInHomepage: boolean;
  showInMenu: boolean;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
}

// ── Computed Stats ────────────────────────────────────────

export interface CategoryStats {
  total: number;
  active: number;
  inactive: number;
  featured: number;
  byLevel: Record<number, number>;
}

// ── Modal Mode ───────────────────────────────────────────

export type CategoryModalMode =
  | { type: 'create'; parentId: number | null }
  | { type: 'edit'; categoryId: number };

// ── Filter Status ────────────────────────────────────────

export type CategoryFilterStatus = 'all' | 'active' | 'inactive' | 'featured';

// ── Tree Expansion State ─────────────────────────────────

export interface CategoryTreeState {
  expandedIds: Set<number>;
  searchQuery: string;
  filteredIds: Set<number>;
  visibleIds: Set<number>;
  highlightId: number | null;
}

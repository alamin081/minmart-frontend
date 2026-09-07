/**
 * ============================================================
 * Category Sidebar — Zepto-Style Modern Flat Sidebar
 * Shows flat sibling list of categories under the active department
 * Features category thumbnails/avatars, sleek active states, no tree clutter
 * Mobile: Horizontal scrollable chips + Bottom Sheet
 * ============================================================
 */

'use client';

import { useState, useMemo } from 'react';
import { Filter, X } from 'lucide-react';
import type { Category } from '@/types/product.types';

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000/api/v1';

interface CategorySidebarProps {
  /** The L1 root category (from URL slug) */
  rootCategory: Category;
  /** Custom subcategory tree from bootstrap data */
  subcategoryTree: Category[];
  /** Currently selected category ID for filtering */
  selectedCategoryId: number;
  /** Callback when a category is clicked */
  onCategorySelect: (categoryId: number) => void;
}

/**
 * Resolve thumbnail image URL from category images, image_url, or icon
 */
function getCategoryThumbnail(cat: Category): string | null {
  if (cat.images && Array.isArray(cat.images)) {
    const thumb = cat.images.find(
      (img: any) => img.imageType === 'thumbnail' && (img.id || img.imageUrl),
    );
    if (thumb) return thumb.id ? `${API_BASE}/categories/${cat.id}/images/${thumb.id}/raw` : thumb.imageUrl;
    const icon = cat.images.find(
      (img: any) => img.imageType === 'icon' && (img.id || img.imageUrl),
    );
    if (icon) return icon.id ? `${API_BASE}/categories/${cat.id}/images/${icon.id}/raw` : icon.imageUrl;
  }
  if (cat.image_url) return cat.image_url;
  if (cat.icon && (cat.icon.startsWith('http') || cat.icon.startsWith('/'))) return cat.icon;
  return null;
}

/**
 * Modern avatar with image thumbnail or letter fallback
 */
function CategoryAvatar({
  category,
  isSelected,
}: {
  category: Category;
  isSelected: boolean;
}) {
  const thumbUrl = getCategoryThumbnail(category);
  const initial = category.name ? category.name.trim().charAt(0).toUpperCase() : '?';

  if (thumbUrl) {
    return (
      <div
        className={`w-9 h-9 rounded-lg overflow-hidden flex-shrink-0 bg-gray-50 border transition-all ${
          isSelected
            ? 'border-pink-200 ring-1 ring-pink-300'
            : 'border-gray-100 group-hover:border-gray-200'
        }`}
      >
        <img
          src={thumbUrl}
          alt={category.name}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 transition-all ${
        isSelected
          ? 'bg-pink-100 text-pink-700 font-extrabold ring-1 ring-pink-300'
          : 'bg-gray-100 text-gray-600 group-hover:bg-pink-50 group-hover:text-pink-600'
      }`}
    >
      {initial}
    </div>
  );
}

/**
 * Find the parent of targetId in the given category tree
 */
function findParentOf(
  nodes: Category[],
  targetId: number,
  currentParent: Category | null = null,
): Category | null {
  for (const node of nodes) {
    if (node.id === targetId) return currentParent;
    if (node.children && node.children.length > 0) {
      const found = findParentOf(node.children, targetId, node);
      if (found !== null) return found;
    }
  }
  return null;
}

export function CategorySidebar({
  rootCategory,
  subcategoryTree = [],
  selectedCategoryId,
  onCategorySelect,
}: CategorySidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Compute sibling categories to display (Zepto-style flat sibling list)
  const { parentCategory, items } = useMemo(() => {
    if (selectedCategoryId === rootCategory.id) {
      return {
        parentCategory: rootCategory,
        items: (subcategoryTree || []).filter((c) => c.is_active !== false),
      };
    }

    const parent = findParentOf(subcategoryTree, selectedCategoryId, rootCategory);
    if (parent && parent.children && parent.children.length > 0) {
      return {
        parentCategory: parent,
        items: parent.children.filter((c) => c.is_active !== false),
      };
    }

    return {
      parentCategory: rootCategory,
      items: (subcategoryTree || []).filter((c) => c.is_active !== false),
    };
  }, [rootCategory, subcategoryTree, selectedCategoryId]);

  const isParentSelected = selectedCategoryId === parentCategory.id;

  return (
    <>
      {/* ── Desktop Sidebar (Zepto Flat Vertical Style) ── */}
      <aside className="hidden lg:block w-[240px] flex-shrink-0">
        <div className="sticky top-32 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Header (Parent Department / All Button) */}
          <button
            onClick={() => onCategorySelect(parentCategory.id)}
            className={`w-full flex items-center gap-3 px-3.5 py-3 transition-all text-left border-l-[3px] ${
              isParentSelected
                ? 'bg-pink-50/80 text-pink-700 border-pink-500 font-bold'
                : 'bg-white hover:bg-gray-50 text-gray-800 border-transparent font-semibold'
            }`}
          >
            <CategoryAvatar category={parentCategory} isSelected={isParentSelected} />
            <span className="text-xs leading-snug truncate flex-1">
              All {parentCategory.name}
            </span>
          </button>

          {/* Subtle Divider */}
          <div className="h-px bg-gray-100" />

          {/* Flat Sibling List */}
          <div className="py-1 max-h-[calc(100vh-220px)] overflow-y-auto divide-y divide-gray-50">
            {items.map((cat) => {
              const isSelected = selectedCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => onCategorySelect(cat.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 transition-all text-left group border-l-[3px] ${
                    isSelected
                      ? 'bg-pink-50/80 border-pink-500 text-pink-700 font-bold'
                      : 'bg-white hover:bg-gray-50 border-transparent text-gray-700 hover:text-gray-900 font-medium'
                  }`}
                >
                  <CategoryAvatar category={cat} isSelected={isSelected} />
                  <span className="text-xs leading-snug line-clamp-2 flex-1">
                    {cat.name}
                  </span>
                </button>
              );
            })}

            {items.length === 0 && (
              <p className="px-4 py-4 text-xs text-gray-400 text-center">
                No subcategories available
              </p>
            )}
          </div>
        </div>
      </aside>

      {/* ── Mobile: Horizontal Scrollable Chips + Bottom Sheet ── */}
      <div className="lg:hidden">
        {/* Horizontal Chip Bar */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-3 -mx-1 px-1">
          <button
            onClick={() => onCategorySelect(parentCategory.id)}
            className={`flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
              isParentSelected
                ? 'bg-pink-500 text-white shadow-sm font-bold'
                : 'bg-gray-100 text-gray-700 hover:bg-pink-50 hover:text-pink-600'
            }`}
          >
            All {parentCategory.name}
          </button>

          {items.map((cat) => {
            const isSelected = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onCategorySelect(cat.id)}
                className={`flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs transition-all whitespace-nowrap ${
                  isSelected
                    ? 'bg-pink-500 text-white shadow-sm font-bold'
                    : 'bg-gray-100 text-gray-700 hover:bg-pink-50 hover:text-pink-600 font-medium'
                }`}
              >
                {cat.name}
              </button>
            );
          })}

          {/* More Categories Button */}
          {items.length > 5 && (
            <button
              onClick={() => setMobileOpen(true)}
              className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all whitespace-nowrap"
            >
              <Filter size={12} /> More
            </button>
          )}
        </div>

        {/* Mobile Bottom Sheet */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            {/* Sheet Content */}
            <div className="relative bg-white rounded-t-2xl max-h-[70vh] overflow-y-auto shadow-2xl">
              {/* Header */}
              <div className="sticky top-0 bg-white z-10 pt-3 pb-2 border-b border-gray-100">
                <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-2" />
                <div className="flex items-center justify-between px-4">
                  <h3 className="text-sm font-bold text-gray-900">
                    Browse {parentCategory.name}
                  </h3>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Flat List */}
              <div className="py-2 px-2 divide-y divide-gray-50">
                <button
                  onClick={() => {
                    onCategorySelect(parentCategory.id);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isParentSelected
                      ? 'bg-pink-50 text-pink-700 font-bold'
                      : 'text-gray-800 hover:bg-gray-50'
                  }`}
                >
                  <CategoryAvatar category={parentCategory} isSelected={isParentSelected} />
                  <span>All {parentCategory.name}</span>
                </button>

                {items.map((cat) => {
                  const isSelected = selectedCategoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => {
                        onCategorySelect(cat.id);
                        setMobileOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-all ${
                        isSelected
                          ? 'bg-pink-50 text-pink-700 font-bold'
                          : 'text-gray-700 hover:bg-gray-50 font-medium'
                      }`}
                    >
                      <CategoryAvatar category={cat} isSelected={isSelected} />
                      <span className="flex-1 text-left">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

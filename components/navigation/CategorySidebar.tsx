/**
 * ============================================================
 * Category Sidebar — Left navigation for category pages
 * Shows nested subcategory tree with expand/collapse and product counts
 * Mobile: horizontal scrollable chips
 * ============================================================
 */

'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, Filter, X } from 'lucide-react';
import type { Category } from '@/types/product.types';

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

export function CategorySidebar({
  rootCategory,
  subcategoryTree = [],
  selectedCategoryId,
  onCategorySelect,
}: CategorySidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const children = (subcategoryTree || []).filter(
    (c) => c.is_active !== false
  );

  return (
    <>
      {/* ── Desktop Sidebar ──────────────────────────── */}
      <aside className="hidden lg:block w-[260px] flex-shrink-0">
        <div className="sticky top-32 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Root category header */}
          <button
            onClick={() => onCategorySelect(rootCategory.id)}
            className={`w-full text-left px-4 py-3.5 font-bold text-sm transition-all ${
              selectedCategoryId === rootCategory.id
                ? 'bg-pink-50 text-pink-700 border-l-[3px] border-pink-500'
                : 'text-gray-900 hover:bg-gray-50 border-l-[3px] border-transparent'
            }`}
          >
            All {rootCategory.name}
          </button>

          {/* Divider */}
          <div className="h-px bg-gray-100" />

          {/* Nested tree */}
          <div className="py-1 max-h-[calc(100vh-200px)] overflow-y-auto">
            {children.map((child) => (
              <TreeNode
                key={child.id}
                category={child}
                selectedId={selectedCategoryId}
                onSelect={onCategorySelect}
                depth={0}
              />
            ))}
            {children.length === 0 && (
              <p className="px-4 py-3 text-xs text-gray-400">
                No subcategories
              </p>
            )}
          </div>
        </div>
      </aside>

      {/* ── Mobile: Filter Button + Bottom Sheet ─────── */}
      <div className="lg:hidden">
        {/* Horizontal chip bar */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-3 -mx-1 px-1">
          <button
            onClick={() => onCategorySelect(rootCategory.id)}
            className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
              selectedCategoryId === rootCategory.id
                ? 'bg-pink-500 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-pink-50 hover:text-pink-600'
            }`}
          >
            All {rootCategory.name}
          </button>
          {children.map((child) => (
            <button
              key={child.id}
              onClick={() => onCategorySelect(child.id)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                selectedCategoryId === child.id
                  ? 'bg-pink-500 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-pink-50 hover:text-pink-600'
              }`}
            >
              {child.name} ({child.productCount ?? 0})
            </button>
          ))}

          {/* More filter button if deep tree */}
          {children.some((c) => c.children && c.children.length > 0) && (
            <button
              onClick={() => setMobileOpen(true)}
              className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all whitespace-nowrap"
            >
              <Filter size={12} /> More
            </button>
          )}
        </div>

        {/* Bottom sheet overlay */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            {/* Sheet */}
            <div className="relative bg-white rounded-t-2xl max-h-[70vh] overflow-y-auto shadow-2xl">
              {/* Handle bar */}
              <div className="sticky top-0 bg-white z-10 pt-3 pb-2 border-b border-gray-100">
                <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-2" />
                <div className="flex items-center justify-between px-4">
                  <h3 className="text-sm font-bold text-gray-900">
                    Browse {rootCategory.name}
                  </h3>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Tree items */}
              <div className="py-2 px-2">
                <button
                  onClick={() => {
                    onCategorySelect(rootCategory.id);
                    setMobileOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    selectedCategoryId === rootCategory.id
                      ? 'bg-pink-50 text-pink-700'
                      : 'text-gray-800 hover:bg-gray-50'
                  }`}
                >
                  All {rootCategory.name}
                </button>
                {children.map((child) => (
                  <MobileTreeNode
                    key={child.id}
                    category={child}
                    selectedId={selectedCategoryId}
                    onSelect={(id) => {
                      onCategorySelect(id);
                      setMobileOpen(false);
                    }}
                    depth={0}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// ── Desktop Tree Node ───────────────────────────────────

function TreeNode({
  category,
  selectedId,
  onSelect,
  depth,
}: {
  category: Category;
  selectedId: number;
  onSelect: (id: number) => void;
  depth: number;
}) {
  const [expanded, setExpanded] = useState(true);
  const children = (category.children || []).filter(
    (c) => c.is_active !== false
  );
  const hasChildren = children.length > 0;
  const isSelected = selectedId === category.id;
  const isEmpty = category.productCount === 0;

  return (
    <div>
      <div
        className={`flex items-center gap-1 transition-all cursor-pointer group ${
          isSelected
            ? 'bg-pink-50 border-l-[3px] border-pink-500'
            : 'border-l-[3px] border-transparent hover:bg-gray-50'
        }`}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
      >
        {/* Expand/collapse button */}
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
            className="w-5 h-5 flex items-center justify-center rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100 flex-shrink-0 transition-colors"
          >
            {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </button>
        ) : (
          <span className="w-5 flex-shrink-0" />
        )}

        {/* Category name */}
        <button
          onClick={() => onSelect(category.id)}
          className={`flex-1 text-left py-2 pr-3 text-xs font-semibold transition-colors truncate ${
            isSelected
              ? 'text-pink-700 font-bold'
              : isEmpty
              ? 'text-gray-400 opacity-60'
              : 'text-gray-600 group-hover:text-gray-900'
          }`}
        >
          {category.name} <span className="text-[10px] text-gray-400 font-normal">({category.productCount ?? 0})</span>
        </button>
      </div>

      {/* Children */}
      {expanded && hasChildren && (
        <div>
          {children.map((child) => (
            <TreeNode
              key={child.id}
              category={child}
              selectedId={selectedId}
              onSelect={onSelect}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Mobile Tree Node ────────────────────────────────────

function MobileTreeNode({
  category,
  selectedId,
  onSelect,
  depth,
}: {
  category: Category;
  selectedId: number;
  onSelect: (id: number) => void;
  depth: number;
}) {
  const [expanded, setExpanded] = useState(true);
  const children = (category.children || []).filter(
    (c) => c.is_active !== false
  );
  const hasChildren = children.length > 0;
  const isSelected = selectedId === category.id;
  const isEmpty = category.productCount === 0;

  return (
    <div>
      <div
        className="flex items-center"
        style={{ paddingLeft: `${8 + depth * 16}px` }}
      >
        {hasChildren && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-6 h-6 flex items-center justify-center rounded text-gray-400 flex-shrink-0"
          >
            {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </button>
        )}
        {!hasChildren && <span className="w-6 flex-shrink-0" />}
        <button
          onClick={() => onSelect(category.id)}
          className={`flex-1 text-left py-2.5 px-2 rounded-lg text-sm transition-all ${
            isSelected
              ? 'font-bold text-pink-700 bg-pink-50'
              : isEmpty
              ? 'text-gray-400 opacity-60'
              : 'text-gray-700 hover:bg-gray-50'
          }`}
        >
          {category.name} <span className="text-xs text-gray-400 font-normal">({category.productCount ?? 0})</span>
        </button>
      </div>
      {expanded && hasChildren && (
        <div>
          {children.map((child) => (
            <MobileTreeNode
              key={child.id}
              category={child}
              selectedId={selectedId}
              onSelect={onSelect}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

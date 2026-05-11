'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { categoryApi } from '@/lib/api/category.api';
import type { Category } from '@/types/product.types';
import { ChevronRight, ChevronDown, FolderOpen, Folder, Package, ArrowRight } from 'lucide-react';

function CategoryNode({ category, level = 0 }: { category: Category; level?: number }) {
  const [expanded, setExpanded] = useState(level === 0);
  const hasChildren = category.children && category.children.length > 0;

  return (
    <div>
      <div className={`group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 hover:bg-emerald-50 cursor-pointer ${level === 0 ? 'bg-white border border-gray-100 shadow-sm' : ''}`}
        style={{ marginLeft: level * 20 }}>
        {/* Expand Toggle */}
        <button onClick={() => setExpanded(!expanded)} className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${hasChildren ? 'hover:bg-emerald-100 text-gray-400' : 'text-transparent cursor-default'}`}>
          {hasChildren && (expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />)}
        </button>
        {/* Icon */}
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${level === 0 ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white' : 'bg-emerald-50 text-emerald-600'}`}>
          {expanded && hasChildren ? <FolderOpen size={18} /> : <Folder size={18} />}
        </div>
        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className={`font-semibold truncate ${level === 0 ? 'text-gray-800 text-base' : 'text-gray-700 text-sm'}`}>{category.name}</h3>
          {category.description && <p className="text-xs text-gray-400 truncate mt-0.5">{category.description}</p>}
        </div>
        {/* Product Count Badge */}
        {category.products && (
          <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-lg">{category.products.length} items</span>
        )}
        {/* View Products Link */}
        <Link href={`/products?category_id=${category.id}`} onClick={(e) => e.stopPropagation()}
          className="opacity-0 group-hover:opacity-100 flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-700 transition-all">
          Browse <ArrowRight size={12} />
        </Link>
      </div>
      {/* Children */}
      {expanded && hasChildren && (
        <div className="mt-1 space-y-1">
          {category.children!.map((child) => (
            <CategoryNode key={child.id} category={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

function SkeletonTree() {
  return (
    <div className="space-y-3 animate-pulse">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-100">
          <div className="w-6 h-6 bg-gray-100 rounded" />
          <div className="w-10 h-10 bg-gray-100 rounded-xl" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-100 rounded w-32" />
            <div className="h-3 bg-gray-100 rounded w-48" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoryApi.getTree()
      .then((data) => setCategories(data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 text-white">
        <div className="max-w-4xl mx-auto px-4 py-10">
          <div className="flex items-center gap-3 mb-2">
            <Package size={28} />
            <h1 className="text-3xl font-bold">Shop by Category</h1>
          </div>
          <p className="text-emerald-100">Browse our organized product categories</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 text-center">
            <div className="text-2xl font-bold text-emerald-600">{categories.length}</div>
            <div className="text-xs text-gray-400 mt-1">Root Categories</div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-5 text-center">
            <div className="text-2xl font-bold text-violet-600">
              {categories.reduce((sum, c) => sum + (c.children?.length || 0), 0)}
            </div>
            <div className="text-xs text-gray-400 mt-1">Subcategories</div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-5 text-center">
            <div className="text-2xl font-bold text-amber-600">
              {categories.reduce((sum, c) => sum + (c.children?.reduce((s, ch) => s + (ch.children?.length || 0), 0) || 0), 0)}
            </div>
            <div className="text-xs text-gray-400 mt-1">Nested Categories</div>
          </div>
        </div>

        {/* Tree */}
        {loading ? <SkeletonTree /> : (
          <div className="space-y-3">
            {categories.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">📂</div>
                <h3 className="text-lg font-semibold text-gray-700">No categories yet</h3>
                <p className="text-sm text-gray-400 mt-1">Categories will appear here once created</p>
              </div>
            ) : (
              categories.map((cat) => <CategoryNode key={cat.id} category={cat} />)
            )}
          </div>
        )}
      </div>
    </div>
  );
}

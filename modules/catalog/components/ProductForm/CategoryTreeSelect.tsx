/**
 * CategoryTreeSelect — Tree-structured dropdown for category selection
 * Replaces the flat <select> in BasicInfoStep.
 * Builds a nested tree from the flat API response using `path` field,
 * shows indentation, search, level badges, and full path breadcrumb.
 */
'use client';

import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { ChevronDown, ChevronRight, FolderOpen, Folder, Search, X } from 'lucide-react';
import { useCategoryTree } from '@/modules/catalog/hooks/useCategories';
import type { Category } from '@/types/product.types';

// ── Tree builder (same logic as CategoryPage) ──────────────

interface TreeNode extends Category {
  children: TreeNode[];
}

function buildTreeFromFlat(flatNodes: Category[]): TreeNode[] {
  if (!flatNodes || flatNodes.length === 0) return [];
  const alreadyNested = flatNodes.some((n) => n.children && n.children.length > 0);
  if (alreadyNested) return flatNodes as TreeNode[];

  const nodeMap = new Map<string, TreeNode>();
  for (const node of flatNodes) {
    const copy: TreeNode = { ...node, children: [] };
    const key = copy.path || copy.slug;
    nodeMap.set(key, copy);
  }

  const roots: TreeNode[] = [];
  for (const node of nodeMap.values()) {
    const path = (node as any).path || node.slug;
    const lastSlash = path.lastIndexOf('/');
    if (lastSlash === -1 || (node as any).level === 1) {
      roots.push(node);
    } else {
      const parentPath = path.substring(0, lastSlash);
      const parent = nodeMap.get(parentPath);
      if (parent) parent.children.push(node);
      else roots.push(node);
    }
  }

  const sortNodes = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => (a.sort_order - b.sort_order) || a.name.localeCompare(b.name));
    for (const n of nodes) if (n.children.length > 0) sortNodes(n.children);
  };
  sortNodes(roots);
  return roots;
}

// ── Flatten tree for search ───────────────────────────────

interface FlatItem {
  id: number;
  name: string;
  level: number;
  path: string;
  hasChildren: boolean;
  node: TreeNode;
}

function flattenTree(nodes: TreeNode[], level = 0, parentPath = ''): FlatItem[] {
  const result: FlatItem[] = [];
  for (const n of nodes) {
    const path = parentPath ? `${parentPath} > ${n.name}` : n.name;
    result.push({ id: n.id, name: n.name, level, path, hasChildren: n.children.length > 0, node: n });
    if (n.children.length > 0) result.push(...flattenTree(n.children, level + 1, path));
  }
  return result;
}

// ── Level badge colors ────────────────────────────────────

const LEVEL_COLORS: Record<number, string> = {
  0: 'bg-blue-100 text-blue-700',
  1: 'bg-emerald-100 text-emerald-700',
  2: 'bg-orange-100 text-orange-700',
  3: 'bg-purple-100 text-purple-700',
};

// ── Component ─────────────────────────────────────────────

interface CategoryTreeSelectProps {
  value: number | undefined;
  onChange: (id: number | undefined) => void;
  error?: string;
}

export function CategoryTreeSelect({ value, onChange, error }: CategoryTreeSelectProps) {
  const { data: rawCategories } = useCategoryTree();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Build tree
  const tree = useMemo(() => buildTreeFromFlat(rawCategories || []), [rawCategories]);
  const allFlat = useMemo(() => flattenTree(tree), [tree]);

  // Selected item
  const selected = useMemo(() => allFlat.find((f) => f.id === value), [allFlat, value]);

  // Auto-expand to show selected item
  useEffect(() => {
    if (value && allFlat.length > 0) {
      const item = allFlat.find((f) => f.id === value);
      if (item) {
        const parts = item.path.split(' > ');
        const idsToExpand: number[] = [];
        let current = '';
        for (const part of parts.slice(0, -1)) {
          current = current ? `${current} > ${part}` : part;
          const ancestor = allFlat.find((f) => f.path === current);
          if (ancestor) idsToExpand.push(ancestor.id);
        }
        setExpandedIds((prev) => new Set([...prev, ...idsToExpand]));
      }
    }
  }, [value, allFlat]);

  // Close on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Focus search when dropdown opens
  useEffect(() => {
    if (isOpen && searchRef.current) {
      setTimeout(() => searchRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Filter items
  const filteredFlat = useMemo(() => {
    if (!search.trim()) return null; // null = show tree
    const q = search.toLowerCase();
    return allFlat.filter((f) => f.name.toLowerCase().includes(q));
  }, [search, allFlat]);

  const toggleExpand = useCallback((id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectCategory = useCallback((id: number) => {
    onChange(id);
    setIsOpen(false);
    setSearch('');
  }, [onChange]);

  // Render tree node recursively
  const renderNode = (node: TreeNode, depth: number): React.ReactNode => {
    const isExpanded = expandedIds.has(node.id);
    const isSelected = value === node.id;
    const levelColor = LEVEL_COLORS[depth] || LEVEL_COLORS[3];
    const levelNum = depth + 1;

    return (
      <div key={node.id}>
        <button
          type="button"
          onClick={() => selectCategory(node.id)}
          className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-violet-50 transition-colors ${
            isSelected ? 'bg-violet-50 text-violet-700 font-semibold' : 'text-gray-700'
          }`}
          style={{ paddingLeft: `${12 + depth * 24}px` }}
        >
          {node.children.length > 0 ? (
            <span
              onClick={(e) => toggleExpand(node.id, e)}
              className="p-0.5 hover:bg-gray-200 rounded shrink-0"
            >
              {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </span>
          ) : (
            <span className="w-[18px] shrink-0" />
          )}
          {node.children.length > 0 ? (
            <FolderOpen size={14} className="text-amber-500 shrink-0" />
          ) : (
            <Folder size={14} className="text-gray-400 shrink-0" />
          )}
          <span className="truncate flex-1 text-left">{node.name}</span>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${levelColor} shrink-0`}>
            L{levelNum}
          </span>
        </button>
        {node.children.length > 0 && isExpanded && (
          <div>{node.children.map((child) => renderNode(child, depth + 1))}</div>
        )}
      </div>
    );
  };

  const inputBase = 'w-full px-4 py-3 border rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 transition-all';
  const borderClass = error
    ? 'border-red-300 focus:border-red-400 focus:ring-red-100 bg-red-50/30'
    : 'border-gray-200 focus:border-violet-400 focus:ring-violet-100';

  return (
    <div ref={dropdownRef} className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`${inputBase} ${borderClass} flex items-center justify-between gap-2 cursor-pointer text-left`}
      >
        {selected ? (
          <span className="truncate text-gray-900">{selected.path}</span>
        ) : (
          <span className="text-gray-300">Select Category</span>
        )}
        <div className="flex items-center gap-1 shrink-0">
          {value && (
            <span
              onClick={(e) => {
                e.stopPropagation();
                onChange(undefined);
              }}
              className="p-0.5 hover:bg-gray-200 rounded"
            >
              <X size={14} className="text-gray-400" />
            </span>
          )}
          <ChevronDown size={16} className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-xl max-h-80 overflow-hidden flex flex-col animate-in fade-in slide-in-from-top-1 duration-150">
          {/* Search */}
          <div className="p-2 border-b border-gray-100">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search categories..."
                className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-violet-200 focus:border-violet-300 placeholder:text-gray-300"
              />
            </div>
          </div>

          {/* Items */}
          <div className="overflow-y-auto flex-1 py-1">
            {filteredFlat ? (
              filteredFlat.length > 0 ? (
                filteredFlat.map((item) => {
                  const levelColor = LEVEL_COLORS[item.level] || LEVEL_COLORS[3];
                  const isSelected = value === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectCategory(item.id)}
                      className={`w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-violet-50 transition-colors ${
                        isSelected ? 'bg-violet-50 text-violet-700 font-semibold' : 'text-gray-700'
                      }`}
                    >
                      <Folder size={14} className="text-gray-400 shrink-0" />
                      <span className="truncate flex-1 text-left">{item.name}</span>
                      <span className="text-[10px] text-gray-400 truncate max-w-[150px]">{item.path}</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${levelColor} shrink-0`}>
                        L{item.level + 1}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="px-4 py-6 text-center text-sm text-gray-400">No categories found</div>
              )
            ) : (
              tree.map((node) => renderNode(node, 0))
            )}
          </div>
        </div>
      )}

      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

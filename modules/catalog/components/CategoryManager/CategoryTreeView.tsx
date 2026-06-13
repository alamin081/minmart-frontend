/**
 * CategoryTreeView — Main tree container component
 * Renders toolbar (search, filters, expand/collapse) + the recursive tree.
 * Receives data from existing hooks, manages tree UI state.
 *
 * VIRTUALIZATION READY
 * When category count exceeds 500, replace the map rendering with
 * @tanstack/react-virtual. The flattenTree() util prepares the flat
 * array needed. Visible items determined by virtualizer.
 * Connector lines need depth info (already in flat array).
 */
'use client';

import { useCallback, useMemo } from 'react';
import { FolderOpen, Search, X, ChevronsUpDown, ChevronsDownUp } from 'lucide-react';
import { CategoryTreeNodeComponent } from './CategoryTreeNode';
import { SEARCH_DEBOUNCE_MS } from '../../constants/category.constants';
import { collectAllIds } from '../../utils/category.utils';
import type { CategoryTreeNode, CategoryFilterStatus } from '../../types/category.types';
import { useState, useEffect, useRef } from 'react';

// ── Filter Tab Config ────────────────────────────────────

const FILTER_TABS: { id: CategoryFilterStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'inactive', label: 'Inactive' },
  { id: 'featured', label: 'Featured' },
];

// ── Props ────────────────────────────────────────────────

interface CategoryTreeViewProps {
  /** Tree data from existing hook */
  tree: CategoryTreeNode[];
  /** Whether data is loading */
  isLoading: boolean;
  /** Search query state */
  searchQuery: string;
  /** Search handler from tree state hook */
  onSearchChange: (query: string) => void;
  /** Current filter status */
  filterStatus: CategoryFilterStatus;
  /** Filter change handler */
  onFilterChange: (status: CategoryFilterStatus) => void;
  /** Expand all handler */
  onExpandAll: () => void;
  /** Collapse all handler */
  onCollapseAll: () => void;
  /** Total count for search result display */
  totalCount: number;
  /** Filtered count (null if no search active) */
  filteredCount: number | null;
  /** Set of expanded node IDs */
  expandedIds: Set<number>;
  /** Set of matched node IDs from search */
  filteredIds: Set<number>;
  /** Set of visible node IDs (matched + ancestors) */
  visibleIds: Set<number>;
  /** ID of currently highlighted node */
  highlightId: number | null;
  /** Toggle expand/collapse for a node */
  onToggle: (id: number) => void;
  /** Edit handler */
  onEdit: (category: CategoryTreeNode) => void;
  /** Delete handler */
  onDelete: (category: CategoryTreeNode) => void;
  /** Add child handler */
  onAddChild: (parent: CategoryTreeNode) => void;
}

// ── Skeleton Loading ─────────────────────────────────────

function SkeletonRows() {
  return (
    <div className="space-y-1 animate-pulse p-2" aria-busy="true" aria-label="Loading categories">
      {Array.from({ length: 6 }).map((_, i) => {
        const indentLevel = i === 0 ? 0 : i <= 2 ? 1 : i <= 4 ? 2 : 3;
        return (
          <div
            key={i}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
            style={{ paddingLeft: `${12 + indentLevel * 24}px` }}
          >
            {/* Fake connector */}
            {indentLevel > 0 && (
              <div className="w-3 h-px bg-gray-100" />
            )}
            {/* Fake chevron */}
            <div className="w-4 h-4 bg-gray-100 rounded" />
            {/* Fake icon */}
            <div className="w-5 h-5 bg-gray-100 rounded" />
            {/* Fake name */}
            <div className="h-4 bg-gray-100 rounded flex-1 max-w-[160px]" />
            {/* Fake badge */}
            <div className="h-5 w-8 bg-gray-100 rounded-md" />
            {/* Fake status dot */}
            <div className="w-2 h-2 bg-gray-100 rounded-full" />
          </div>
        );
      })}
    </div>
  );
}

// ── Empty States ─────────────────────────────────────────

function EmptyState() {
  return (
    <div className="text-center py-20">
      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <FolderOpen className="text-gray-300" size={28} />
      </div>
      <p className="text-sm font-semibold text-gray-500">No categories yet</p>
      <p className="text-xs text-gray-400 mt-1.5">
        Start by creating your first root category
      </p>
    </div>
  );
}

function NoSearchResults({ query, onClear }: { query: string; onClear: () => void }) {
  return (
    <div className="text-center py-16">
      <Search className="mx-auto mb-3 text-gray-200" size={32} />
      <p className="text-sm text-gray-500">
        No categories match &quot;<span className="font-semibold text-violet-600">{query}</span>&quot;
      </p>
      <button
        onClick={onClear}
        className="mt-3 px-4 py-2 text-xs font-semibold text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
      >
        Clear Search
      </button>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────

export function CategoryTreeView({
  tree,
  isLoading,
  searchQuery,
  onSearchChange,
  filterStatus,
  onFilterChange,
  onExpandAll,
  onCollapseAll,
  totalCount,
  filteredCount,
  expandedIds,
  filteredIds,
  visibleIds,
  highlightId,
  onToggle,
  onEdit,
  onDelete,
  onAddChild,
}: CategoryTreeViewProps) {
  // ── Local search with debounce ──
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => onSearchChange(localSearch), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [localSearch, onSearchChange]);

  // Sync external search changes
  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  const clearSearch = useCallback(() => {
    setLocalSearch('');
    onSearchChange('');
    inputRef.current?.focus();
  }, [onSearchChange]);

  // Memoize stable empty sets for when no search is active
  const emptySet = useMemo(() => new Set<number>(), []);
  const activeMatchedIds = searchQuery ? filteredIds : emptySet;
  const activeVisibleIds = searchQuery ? visibleIds : emptySet;

  // ── Render ──

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* ── Toolbar ── */}
      <div className="p-4 border-b border-gray-50 space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Search Input */}
          <div className="flex-1 min-w-[240px] relative">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none"
              size={16}
            />
            <input
              ref={inputRef}
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search categories..."
              aria-label="Search categories"
              className="w-full pl-10 pr-8 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:bg-white focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all placeholder:text-gray-300"
            />
            {localSearch && (
              <button
                onClick={clearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div
            className="flex items-center bg-gray-100 rounded-lg p-0.5"
            role="tablist"
            aria-label="Category filter"
          >
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={filterStatus === tab.id}
                onClick={() => onFilterChange(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  filterStatus === tab.id
                    ? 'bg-white text-violet-700 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Expand / Collapse */}
          <div className="flex items-center gap-1">
            <button
              onClick={onExpandAll}
              className="flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-gray-500 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
              aria-label="Expand all categories"
              title="Expand All"
            >
              <ChevronsUpDown size={14} />
              <span className="hidden sm:inline">Expand</span>
            </button>
            <button
              onClick={onCollapseAll}
              className="flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-gray-500 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
              aria-label="Collapse all categories"
              title="Collapse All"
            >
              <ChevronsDownUp size={14} />
              <span className="hidden sm:inline">Collapse</span>
            </button>
          </div>
        </div>

        {/* Search result counter */}
        {filteredCount !== null && (
          <p className="text-xs text-gray-500" aria-live="polite">
            Showing{' '}
            <span className="font-semibold text-violet-600">{filteredCount}</span>{' '}
            of {totalCount} categories
          </p>
        )}
      </div>

      {/* ── Tree Area ── */}
      <div className="p-2 max-h-[calc(100vh-320px)] overflow-y-auto">
        {isLoading ? (
          <SkeletonRows />
        ) : tree.length === 0 ? (
          <EmptyState />
        ) : searchQuery && filteredIds.size === 0 ? (
          <NoSearchResults query={searchQuery} onClear={clearSearch} />
        ) : (
          <div role="tree" aria-label="Category tree" className="space-y-0.5">
            {tree.map((node, index) => {
              // Skip invisible nodes when searching
              if (
                searchQuery &&
                activeVisibleIds.size > 0 &&
                !activeVisibleIds.has(node.id)
              ) {
                return null;
              }

              const nodeIsLast = index === tree.length - 1;

              return (
                <CategoryTreeNodeComponent
                  key={node.id}
                  category={node}
                  depth={0}
                  isLast={nodeIsLast}
                  isExpanded={expandedIds.has(node.id)}
                  isMatched={activeMatchedIds.has(node.id)}
                  isHighlighted={highlightId === node.id}
                  searchQuery={searchQuery}
                  onToggle={onToggle}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onAddChild={onAddChild}
                  expandedIds={expandedIds}
                  matchedIds={activeMatchedIds}
                  visibleIds={activeVisibleIds}
                  highlightId={highlightId}
                  ancestorIsLast={[]}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

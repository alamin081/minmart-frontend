/**
 * CategoryTree — Recursive tree rendering with skeleton loading
 */
'use client';

import { useCallback } from 'react';
import { FolderOpen } from 'lucide-react';
import { CategoryNode } from './CategoryNode';
import type { CategoryTreeNode } from '../../types/category.types';

interface CategoryTreeProps {
  tree: CategoryTreeNode[];
  expandedIds: Set<number>;
  filteredIds: Set<number>;
  visibleIds: Set<number>;
  highlightId: number | null;
  searchQuery: string;
  onToggle: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (category: CategoryTreeNode) => void;
  onAddChild: (parentId: number) => void;
  isLoading: boolean;
}

function SkeletonRows() {
  return (
    <div className="space-y-1.5 animate-pulse" aria-busy="true" aria-label="Loading categories">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-3 py-3 rounded-xl" style={{ paddingLeft: `${12 + (i % 3) * 24}px` }}>
          <div className="w-4 h-4 bg-gray-100 rounded" />
          <div className="w-5 h-5 bg-gray-100 rounded" />
          <div className="h-4 bg-gray-100 rounded flex-1 max-w-[180px]" />
          <div className="h-5 w-8 bg-gray-100 rounded-md" />
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-16">
      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gray-50 flex items-center justify-center">
        <FolderOpen className="text-gray-300" size={28} />
      </div>
      <p className="text-sm font-semibold text-gray-500">No categories yet</p>
      <p className="text-xs text-gray-400 mt-1">Create your first root category to get started</p>
    </div>
  );
}

function NoSearchResults({ query }: { query: string }) {
  return (
    <div className="text-center py-12">
      <p className="text-sm text-gray-500">
        No categories match &quot;<span className="font-semibold text-violet-600">{query}</span>&quot;
      </p>
    </div>
  );
}

function RecursiveNodes({
  nodes,
  depth,
  expandedIds,
  filteredIds,
  visibleIds,
  highlightId,
  searchQuery,
  onToggle,
  onEdit,
  onDelete,
  onAddChild,
}: {
  nodes: CategoryTreeNode[];
  depth: number;
} & Omit<CategoryTreeProps, 'tree' | 'isLoading'>) {
  return (
    <>
      {nodes.map((node) => {
        // Skip invisible nodes when searching
        if (searchQuery && visibleIds.size > 0 && !visibleIds.has(node.id)) return null;

        const isExpanded = expandedIds.has(node.id);
        const isMatch = filteredIds.has(node.id);
        const isHighlighted = highlightId === node.id;

        return (
          <div key={node.id} id={`category-children-${node.id}`}>
            <CategoryNode
              category={node}
              depth={depth}
              isExpanded={isExpanded}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
              onAddChild={onAddChild}
              searchQuery={searchQuery}
              isHighlighted={isHighlighted}
              isSearchMatch={isMatch}
            />
            {isExpanded && node.children.length > 0 && (
              <div role="group" aria-label={`${node.name} children`}>
                <RecursiveNodes
                  nodes={node.children}
                  depth={depth + 1}
                  expandedIds={expandedIds}
                  filteredIds={filteredIds}
                  visibleIds={visibleIds}
                  highlightId={highlightId}
                  searchQuery={searchQuery}
                  onToggle={onToggle}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onAddChild={onAddChild}
                />
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

export function CategoryTree({
  tree,
  expandedIds,
  filteredIds,
  visibleIds,
  highlightId,
  searchQuery,
  onToggle,
  onEdit,
  onDelete,
  onAddChild,
  isLoading,
}: CategoryTreeProps) {
  if (isLoading) return <SkeletonRows />;
  if (tree.length === 0) return <EmptyState />;
  if (searchQuery && filteredIds.size === 0) return <NoSearchResults query={searchQuery} />;

  return (
    <div role="tree" aria-label="Category tree" className="space-y-0.5">
      <RecursiveNodes
        nodes={tree}
        depth={0}
        expandedIds={expandedIds}
        filteredIds={filteredIds}
        visibleIds={visibleIds}
        highlightId={highlightId}
        searchQuery={searchQuery}
        onToggle={onToggle}
        onEdit={onEdit}
        onDelete={onDelete}
        onAddChild={onAddChild}
      />
    </div>
  );
}

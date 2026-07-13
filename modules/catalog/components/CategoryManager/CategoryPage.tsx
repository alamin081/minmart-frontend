/**
 * CategoryPage — Container component, composes all CategoryManager pieces
 * Uses new enhanced tree components with connector lines, separated badges/actions,
 * animated expand/collapse, and sticky stats bar.
 */
'use client';

import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { FolderTree, Plus, RefreshCw, WifiOff, AlertCircle } from 'lucide-react';
import { CategoryStatsBar } from '@/components/admin/CategoryStatsBar';
import { CategoryTreeView } from './CategoryTreeView';
import { CategoryFormModal } from './CategoryFormModal';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { useCategoryTreeData, useCategoryTreeState } from './useCategoryTreeState';
import { useDeleteCategory } from '../../hooks/useCategoryMutations';
import type { CategoryModalMode, CategoryTreeNode } from '../../types/category.types';

/**
 * Build nested tree from flat API response using `path` field.
 * API returns all categories flat with `children: []` and `parent_id: null`.
 * The `path` field encodes hierarchy: "home/home-needs/bucket-tub"
 * means this L3 category's parent path is "home/home-needs" (L2).
 */
function buildTreeFromFlat(flatNodes: CategoryTreeNode[]): CategoryTreeNode[] {
  if (flatNodes.length === 0) return [];

  // Check if tree is already nested (children populated)
  const alreadyNested = flatNodes.some(n => n.children && n.children.length > 0);
  if (alreadyNested) return flatNodes;

  // Create deep copies with fresh children arrays
  const nodeMap = new Map<string, CategoryTreeNode>();
  const idMap = new Map<number, CategoryTreeNode>();

  for (const node of flatNodes) {
    const copy: CategoryTreeNode = { ...node, children: [] };
    const slug = copy.path || copy.slug;
    nodeMap.set(slug, copy);
    idMap.set(copy.id, copy);
  }

  const roots: CategoryTreeNode[] = [];

  for (const node of nodeMap.values()) {
    const path = node.path || node.slug;
    // Find parent by removing the last path segment
    const lastSlash = path.lastIndexOf('/');

    if (lastSlash === -1 || node.level === 1) {
      // Root node (L1) — no parent
      roots.push(node);
    } else {
      const parentPath = path.substring(0, lastSlash);
      const parent = nodeMap.get(parentPath);
      if (parent) {
        parent.children.push(node);
      } else {
        // Parent not found by path, treat as root
        roots.push(node);
      }
    }
  }

  // Sort children by sort_order then name
  const sortChildren = (nodes: CategoryTreeNode[]) => {
    nodes.sort((a, b) => (a.sort_order - b.sort_order) || a.name.localeCompare(b.name));
    for (const n of nodes) {
      if (n.children.length > 0) sortChildren(n.children);
    }
  };
  sortChildren(roots);

  return roots;
}

export function CategoryPage() {
  const { data: rawTree = [], isLoading, error, refetch } = useCategoryTreeData();

  // Transform flat API data into nested tree
  const tree = useMemo(() => buildTreeFromFlat(rawTree), [rawTree]);

  const {
    expandedIds,
    searchQuery,
    filteredIds,
    visibleIds,
    filteredTree,
    filteredCount,
    stats,
    filterStatus,
    highlightId,
    toggleExpand,
    expandAll,
    collapseAll,
    setSearch,
    setFilterStatus,
    highlightNode,
  } = useCategoryTreeState(tree);

  // Auto-expand L1 nodes on first data load
  const hasInitialExpand = useRef(false);
  useEffect(() => {
    if (tree.length > 0 && !hasInitialExpand.current) {
      hasInitialExpand.current = true;
      // Expand all L1 (root) nodes by toggling each
      for (const node of tree) {
        if (node.children.length > 0) {
          toggleExpand(node.id);
        }
      }
    }
  }, [tree, toggleExpand]);

  const [modalMode, setModalMode] = useState<CategoryModalMode | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryTreeNode | null>(null);
  const [blockedDetails, setBlockedDetails] = useState<{
    products: { id: number; name: string }[];
    children: { id: number; name: string }[];
    categoryName: string;
  } | null>(null);
  const deleteMut = useDeleteCategory();

  // ── Handlers ──

  const handleEdit = useCallback((category: CategoryTreeNode) => {
    setModalMode({ type: 'edit', categoryId: category.id });
  }, []);

  const handleAddRoot = useCallback(() => {
    setModalMode({ type: 'create', parentId: null });
  }, []);

  const handleAddChild = useCallback((parent: CategoryTreeNode) => {
    setModalMode({ type: 'create', parentId: parent.id });
  }, []);

  const handleDelete = useCallback((category: CategoryTreeNode) => {
    setBlockedDetails(null);
    setDeleteTarget(category);
  }, []);

  const confirmDelete = useCallback(() => {
    if (deleteTarget) {
      deleteMut.mutate(deleteTarget.id, {
        onSuccess: () => {
          setDeleteTarget(null);
          setBlockedDetails(null);
        },
        onError: (err: any) => {
          const apiErrorData = err.data;
          if (apiErrorData?.code === 'CATEGORY_DELETE_BLOCKED') {
            setBlockedDetails({
              products: apiErrorData.details?.products || [],
              children: apiErrorData.details?.children || [],
              categoryName: deleteTarget.name,
            });
          }
        },
      });
    }
  }, [deleteTarget, deleteMut]);

  const handleModalSuccess = useCallback((id: number) => {
    setModalMode(null);
    highlightNode(id);
    // Scroll the highlighted node into view after render
    setTimeout(() => {
      const el = document.getElementById(`category-node-${id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
  }, [highlightNode]);

  const handleModalClose = useCallback(() => {
    setModalMode(null);
  }, []);

  // ── Error state ──

  if (error && !isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader onAddRoot={handleAddRoot} />
        <div className="bg-white rounded-2xl border border-red-200 p-16 text-center">
          {(error as { message?: string })?.message?.includes('Network') ? (
            <>
              <WifiOff size={40} className="mx-auto mb-3 text-red-300" />
              <p className="text-sm font-semibold text-gray-700">You are offline</p>
              <p className="text-xs text-gray-400 mt-1">Changes will not be saved. Check your connection.</p>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-red-600">Failed to load categories</p>
              <p className="text-xs text-gray-400 mt-1">{(error as { message?: string })?.message || 'Unknown error'}</p>
            </>
          )}
          <button
            onClick={() => refetch()}
            className="mt-4 flex items-center gap-1.5 px-4 py-2 mx-auto bg-violet-600 text-white rounded-xl text-sm font-bold hover:bg-violet-700 transition-colors"
          >
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {/* Sticky Stats Bar */}
      <CategoryStatsBar
        tree={tree}
        isLoading={isLoading}
        activeFilter={filterStatus}
        onFilterChange={setFilterStatus}
      />

      <div className="space-y-6 p-6">
        {/* Header */}
        <PageHeader onAddRoot={handleAddRoot} />

        {/* Tree View (includes toolbar + tree) */}
        <CategoryTreeView
          tree={filteredTree}
          isLoading={isLoading}
          searchQuery={searchQuery}
          onSearchChange={setSearch}
          filterStatus={filterStatus}
          onFilterChange={setFilterStatus}
          onExpandAll={expandAll}
          onCollapseAll={collapseAll}
          totalCount={stats.total}
          filteredCount={filteredCount}
          expandedIds={expandedIds}
          filteredIds={filteredIds}
          visibleIds={visibleIds}
          highlightId={highlightId}
          onToggle={toggleExpand}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onAddChild={handleAddChild}
        />
      </div>

      {/* Form Modal */}
      <CategoryFormModal
        mode={modalMode}
        tree={tree}
        onClose={handleModalClose}
        onSuccess={handleModalSuccess}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget && !blockedDetails}
        title="Delete Category"
        message={
          deleteTarget?.children?.length
            ? `Cannot delete "${deleteTarget.name}" — it has ${deleteTarget.children.length} subcategor${deleteTarget.children.length === 1 ? 'y' : 'ies'}. Move or delete them first.`
            : `Are you sure you want to delete "${deleteTarget?.name}"? ${deleteTarget?.product_count ? `${deleteTarget.product_count} products will be unassigned.` : ''}`
        }
        confirmText="Delete"
        variant="danger"
        loading={deleteMut.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Blocked Deletion Dialog */}
      {blockedDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600 shrink-0">
                <AlertCircle size={22} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Deletion Blocked</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Cannot delete category &ldquo;{blockedDetails.categoryName}&rdquo; because it has active associations.
                </p>
              </div>
            </div>

            <div className="space-y-3 max-h-60 overflow-y-auto">
              {blockedDetails.children.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-gray-700">Subcategories ({blockedDetails.children.length}):</p>
                  <ul className="text-xs text-gray-600 bg-gray-50 rounded-xl p-3 space-y-1 font-mono">
                    {blockedDetails.children.map((c) => (
                      <li key={c.id}>• [ID: {c.id}] {c.name}</li>
                    ))}
                  </ul>
                </div>
              )}

              {blockedDetails.products.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-gray-700">Products ({blockedDetails.products.length}):</p>
                  <ul className="text-xs text-gray-600 bg-gray-50 rounded-xl p-3 space-y-1 font-mono">
                    {blockedDetails.products.map((p) => (
                      <li key={p.id}>• [ID: {p.id}] {p.name}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => {
                  setBlockedDetails(null);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 bg-gray-100 text-gray-800 text-sm font-bold rounded-xl hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Page Header (extracted) ──

function PageHeader({ onAddRoot }: { onAddRoot: () => void }) {
  return (
    <div className="flex items-center justify-between flex-wrap gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-200">
            <FolderTree className="text-white" size={22} />
          </div>
          Categories
        </h1>
      </div>
      <button
        onClick={onAddRoot}
        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-violet-500 text-white rounded-xl text-sm font-bold hover:from-violet-700 hover:to-violet-600 transition-all shadow-lg shadow-violet-200"
      >
        <Plus size={18} /> Add Root Category
      </button>
    </div>
  );
}

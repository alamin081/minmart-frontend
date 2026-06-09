/**
 * CategoryPage — Container component, composes all CategoryManager pieces
 */
'use client';

import { useState, useCallback } from 'react';
import { FolderTree, Plus, RefreshCw, WifiOff } from 'lucide-react';
import { CategoryStats } from './CategoryStats';
import { CategoryToolbar } from './CategoryToolbar';
import { CategoryTree } from './CategoryTree';
import { CategoryFormModal } from './CategoryFormModal';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { useCategoryTreeData, useCategoryTreeState } from '../../hooks/useCategoryTree';
import { useDeleteCategory } from '../../hooks/useCategoryMutations';
import type { CategoryModalMode, CategoryTreeNode } from '../../types/category.types';

export function CategoryPage() {
  const { data: tree = [], isLoading, error, refetch } = useCategoryTreeData();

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

  const [modalMode, setModalMode] = useState<CategoryModalMode | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryTreeNode | null>(null);
  const deleteMut = useDeleteCategory();

  // ── Handlers ──

  const handleEdit = useCallback((id: number) => {
    setModalMode({ type: 'edit', categoryId: id });
  }, []);

  const handleAddRoot = useCallback(() => {
    setModalMode({ type: 'create', parentId: null });
  }, []);

  const handleAddChild = useCallback((parentId: number) => {
    setModalMode({ type: 'create', parentId });
  }, []);

  const handleDelete = useCallback((category: CategoryTreeNode) => {
    setDeleteTarget(category);
  }, []);

  const confirmDelete = useCallback(() => {
    if (deleteTarget) {
      deleteMut.mutate(deleteTarget.id, {
        onSuccess: () => setDeleteTarget(null),
      });
    }
  }, [deleteTarget, deleteMut]);

  const handleModalSuccess = useCallback((id: number) => {
    setModalMode(null);
    highlightNode(id);
    // Scroll the highlighted node into view
    setTimeout(() => {
      const el = document.getElementById(`category-children-${id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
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
    <div className="space-y-6">
      {/* Header */}
      <PageHeader onAddRoot={handleAddRoot} />

      {/* Stats */}
      {!isLoading && tree.length > 0 && <CategoryStats stats={stats} />}

      {/* Toolbar */}
      <CategoryToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearch}
        filterStatus={filterStatus}
        onFilterChange={setFilterStatus}
        onExpandAll={expandAll}
        onCollapseAll={collapseAll}
        totalCount={stats.total}
        filteredCount={filteredCount}
      />

      {/* Tree */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <CategoryTree
          tree={filteredTree}
          expandedIds={expandedIds}
          filteredIds={filteredIds}
          visibleIds={visibleIds}
          highlightId={highlightId}
          searchQuery={searchQuery}
          onToggle={toggleExpand}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onAddChild={handleAddChild}
          isLoading={isLoading}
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
        open={!!deleteTarget}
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

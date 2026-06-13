/**
 * CategoryNodeActions — Edit/Delete/Add Child action buttons
 * Hidden on desktop (shown on row hover via group-hover).
 * Always visible on mobile.
 */
'use client';

import { memo, useCallback } from 'react';
import { Pencil, PlusCircle, Trash2, Loader2 } from 'lucide-react';
import { MAX_CATEGORY_DEPTH } from '../../constants/category.constants';
import type { CategoryTreeNode } from '../../types/category.types';

interface CategoryNodeActionsProps {
  /** The category this actions bar belongs to */
  category: CategoryTreeNode;
  /** Callback when edit is clicked */
  onEdit: (category: CategoryTreeNode) => void;
  /** Callback when delete is clicked */
  onDelete: (category: CategoryTreeNode) => void;
  /** Callback when add child is clicked */
  onAddChild: (parentCategory: CategoryTreeNode) => void;
  /** Whether a delete operation is in progress */
  isDeleting?: boolean;
}

function CategoryNodeActionsInner({
  category,
  onEdit,
  onDelete,
  onAddChild,
  isDeleting = false,
}: CategoryNodeActionsProps) {
  const level = category.level ?? 1;
  const canAddChild = level < MAX_CATEGORY_DEPTH;

  const handleEdit = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onEdit(category);
    },
    [onEdit, category],
  );

  const handleAddChild = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onAddChild(category);
    },
    [onAddChild, category],
  );

  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onDelete(category);
    },
    [onDelete, category],
  );

  return (
    <div className="flex items-center gap-0.5 shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-150">
      {/* Edit button */}
      <button
        onClick={handleEdit}
        className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 transition-colors"
        aria-label={`Edit ${category.name}`}
        title="Edit category"
        tabIndex={-1}
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>

      {/* Add Child button — hidden at max depth */}
      {canAddChild && (
        <button
          onClick={handleAddChild}
          className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
          aria-label={`Add subcategory to ${category.name}`}
          title="Add subcategory"
          tabIndex={-1}
        >
          <PlusCircle className="h-3.5 w-3.5" />
        </button>
      )}

      {/* Delete button */}
      <button
        onClick={handleDelete}
        disabled={isDeleting}
        className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
        aria-label={`Delete ${category.name}`}
        title="Delete category"
        tabIndex={-1}
      >
        {isDeleting ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Trash2 className="h-3.5 w-3.5" />
        )}
      </button>
    </div>
  );
}

export const CategoryNodeActions = memo(CategoryNodeActionsInner);

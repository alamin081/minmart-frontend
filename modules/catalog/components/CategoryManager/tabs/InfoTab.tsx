/**
 * InfoTab — Read-only info (edit mode only) + Danger Zone
 */
'use client';

import { useState, useCallback } from 'react';
import { Calendar, FolderTree, Link2, Package, Layers, AlertTriangle } from 'lucide-react';
import type { CategoryTreeNode } from '../../../types/category.types';
import { MAX_CATEGORY_DEPTH } from '../../../constants/category.constants';

interface InfoTabProps {
  category: CategoryTreeNode;
  onDelete: () => void;
  isDeleting: boolean;
}

function InfoCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
      <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-400 shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-400 font-medium">{label}</p>
        <p className="text-sm text-gray-800 font-semibold mt-0.5 break-all">{value}</p>
      </div>
    </div>
  );
}

export function InfoTab({ category, onDelete, isDeleting }: InfoTabProps) {
  const [confirmName, setConfirmName] = useState('');
  const level = category.level ?? 1;
  const remainingLevels = MAX_CATEGORY_DEPTH - level;
  const childCount = category.children.length;
  const hasChildren = childCount > 0;

  const canDelete = !hasChildren && confirmName.trim().toLowerCase() === category.name.toLowerCase();

  const handleDelete = useCallback(() => {
    if (canDelete) onDelete();
  }, [canDelete, onDelete]);

  return (
    <div className="space-y-6">
      {/* Info cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <InfoCard
          icon={<Layers size={16} />}
          label="Level"
          value={
            <span>
              L{level} — {remainingLevels > 0 ? `Can have ${remainingLevels} more level${remainingLevels > 1 ? 's' : ''} of subcategories` : 'No further children allowed'}
            </span>
          }
        />
        <InfoCard
          icon={<Link2 size={16} />}
          label="Full URL Path"
          value={category.path || category.slug}
        />
        <InfoCard
          icon={<Calendar size={16} />}
          label="Created"
          value={new Date(category.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
        />
        <InfoCard
          icon={<Calendar size={16} />}
          label="Last Updated"
          value={new Date(category.updated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
        />
        <InfoCard
          icon={<Package size={16} />}
          label="Products"
          value={`${category.product_count ?? 0} products in this category`}
        />
        <InfoCard
          icon={<FolderTree size={16} />}
          label="Children"
          value={`${childCount} direct subcategor${childCount === 1 ? 'y' : 'ies'}`}
        />
      </div>

      {/* Danger Zone */}
      <div className="border-2 border-red-200 rounded-xl p-5 bg-red-50/30">
        <h4 className="text-sm font-bold text-red-800 flex items-center gap-2">
          <AlertTriangle size={16} /> Delete Category
        </h4>
        <p className="text-xs text-red-600 mt-2 leading-relaxed">
          {hasChildren
            ? `This category has ${childCount} subcategor${childCount === 1 ? 'y' : 'ies'}. You must delete or move all subcategories before this category can be deleted.`
            : `This category has ${category.product_count ?? 0} products. Deleting will not delete products but removes their category assignment.`}
        </p>

        {!hasChildren && (
          <div className="mt-4 space-y-3">
            <div>
              <label htmlFor="delete-confirm" className="block text-xs text-red-700 font-medium mb-1">
                Type <span className="font-bold">{category.name}</span> to confirm
              </label>
              <input
                id="delete-confirm"
                type="text"
                value={confirmName}
                onChange={(e) => setConfirmName(e.target.value)}
                placeholder={category.name}
                className="w-full px-3 py-2 border border-red-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-200 placeholder:text-red-200"
              />
            </div>
            <button
              type="button"
              onClick={handleDelete}
              disabled={!canDelete || isDeleting}
              className="px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {isDeleting ? 'Deleting...' : 'Delete Category'}
            </button>
          </div>
        )}

        {hasChildren && (
          <button
            type="button"
            disabled
            className="mt-3 px-4 py-2 bg-red-200 text-red-400 text-sm font-semibold rounded-lg cursor-not-allowed"
          >
            Delete Category (has children)
          </button>
        )}
      </div>
    </div>
  );
}

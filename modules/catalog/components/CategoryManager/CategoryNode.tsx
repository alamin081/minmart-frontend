/**
 * CategoryNode — Single tree node with expand/collapse, badges, actions
 * Full keyboard accessibility: aria-expanded, aria-controls, role="treeitem"
 */
'use client';

import { memo, useCallback } from 'react';
import { ChevronRight, Edit, Trash2, Plus, Folder, Star, Home, EyeOff } from 'lucide-react';
import { DynamicLucideIcon } from './DynamicLucideIcon';
import { INDENT_PER_LEVEL, LEVEL_COLORS, MAX_CATEGORY_DEPTH } from '../../constants/category.constants';
import { highlightText } from '../../utils/category.utils';
import type { CategoryTreeNode } from '../../types/category.types';

interface CategoryNodeProps {
  category: CategoryTreeNode;
  depth: number;
  isExpanded: boolean;
  onToggle: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (category: CategoryTreeNode) => void;
  onAddChild: (parentId: number) => void;
  searchQuery: string;
  isHighlighted: boolean;
  isSearchMatch: boolean;
}

function CategoryNodeInner({
  category,
  depth,
  isExpanded,
  onToggle,
  onEdit,
  onDelete,
  onAddChild,
  searchQuery,
  isHighlighted,
  isSearchMatch,
}: CategoryNodeProps) {
  const hasChildren = category.children.length > 0;
  const level = category.level ?? depth + 1;
  const levelColor = LEVEL_COLORS[level] || LEVEL_COLORS[1];
  const canAddChild = level < MAX_CATEGORY_DEPTH;
  const childrenId = `category-children-${category.id}`;

  const handleToggle = useCallback(() => onToggle(category.id), [onToggle, category.id]);
  const handleEdit = useCallback(() => onEdit(category.id), [onEdit, category.id]);
  const handleDelete = useCallback(() => onDelete(category), [onDelete, category]);
  const handleAddChild = useCallback(() => onAddChild(category.id), [onAddChild, category.id]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (hasChildren) handleToggle();
      }
    },
    [hasChildren, handleToggle],
  );

  // Render highlighted name
  const nameSegments = searchQuery ? highlightText(category.name, searchQuery) : null;

  return (
    <div
      role="treeitem"
      aria-expanded={hasChildren ? isExpanded : undefined}
      aria-level={level}
      aria-label={category.name}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={`group flex items-center gap-2 px-3 py-2.5 rounded-xl transition-all cursor-pointer select-none
        ${isHighlighted ? 'bg-violet-100 ring-2 ring-violet-300 animate-pulse' : ''}
        ${isSearchMatch && !isHighlighted ? 'bg-amber-50/60' : ''}
        ${!isHighlighted && !isSearchMatch ? 'hover:bg-gray-50' : ''}
      `}
      style={{
        paddingLeft: `${12 + depth * INDENT_PER_LEVEL}px`,
        borderLeft: category.theme_color
          ? `3px solid ${category.theme_color}`
          : '3px solid transparent',
      }}
    >
      {/* Expand/Collapse */}
      <button
        onClick={(e) => { e.stopPropagation(); handleToggle(); }}
        aria-controls={hasChildren ? childrenId : undefined}
        aria-expanded={hasChildren ? isExpanded : undefined}
        aria-label={hasChildren ? (isExpanded ? 'Collapse' : 'Expand') : undefined}
        className={`w-5 h-5 flex items-center justify-center rounded transition-transform shrink-0 ${
          hasChildren
            ? 'text-gray-400 hover:text-violet-600 hover:bg-violet-50'
            : 'invisible'
        } ${isExpanded ? 'rotate-90' : ''}`}
        tabIndex={-1}
      >
        <ChevronRight size={14} />
      </button>

      {/* Icon */}
      <div className="w-5 h-5 flex items-center justify-center shrink-0 text-gray-400">
        {category.icon && category.icon.startsWith('http') ? (
          <img src={category.icon} alt="" className="w-5 h-5 rounded object-cover" />
        ) : category.icon ? (
          <DynamicLucideIcon name={category.icon} size={16} />
        ) : (
          <Folder size={16} />
        )}
      </div>

      {/* Name */}
      <span className="text-sm font-medium text-gray-800 truncate min-w-0 flex-1" onClick={handleEdit}>
        {nameSegments
          ? nameSegments.map((seg, i) =>
              seg.highlighted ? (
                <mark key={i} className="bg-yellow-200 text-yellow-900 rounded px-0.5">
                  {seg.text}
                </mark>
              ) : (
                <span key={i}>{seg.text}</span>
              ),
            )
          : category.name}
      </span>

      {/* Level badge */}
      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border shrink-0 ${levelColor.bg} ${levelColor.text} ${levelColor.border}`}>
        L{level}
      </span>

      {/* Product count */}
      {category.product_count !== undefined && category.product_count > 0 && (
        <span className="text-[11px] text-gray-400 shrink-0">({category.product_count})</span>
      )}

      {/* Badges */}
      <div className="flex items-center gap-1 shrink-0">
        {category.is_featured && (
          <span className="text-amber-400" title="Featured" aria-label="Featured"><Star size={12} className="fill-amber-400" /></span>
        )}
        {category.show_in_homepage && (
          <span className="text-blue-400" title="Homepage" aria-label="On homepage"><Home size={12} /></span>
        )}
        {!category.show_in_menu && (
          <span className="text-gray-300" title="Hidden from menu" aria-label="Hidden from menu"><EyeOff size={12} /></span>
        )}
      </div>

      {/* Status dot */}
      <span
        className={`w-2 h-2 rounded-full shrink-0 ${category.is_active ? 'bg-emerald-400' : 'bg-gray-300'}`}
        title={category.is_active ? 'Active' : 'Inactive'}
        aria-label={category.is_active ? 'Active' : 'Inactive'}
      />

      {/* Theme color preview */}
      {category.theme_color && (
        <span
          className="w-3 h-3 rounded-sm border border-gray-200 shrink-0"
          style={{ backgroundColor: category.theme_color }}
          title={`Theme: ${category.theme_color}`}
        />
      )}

      {/* Actions (hover on desktop, always on mobile) */}
      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
        <button
          onClick={(e) => { e.stopPropagation(); handleEdit(); }}
          className="p-1.5 rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 transition-colors"
          aria-label={`Edit ${category.name}`}
          tabIndex={-1}
        >
          <Edit size={13} />
        </button>
        {canAddChild && (
          <button
            onClick={(e) => { e.stopPropagation(); handleAddChild(); }}
            className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
            aria-label={`Add child to ${category.name}`}
            tabIndex={-1}
          >
            <Plus size={13} />
          </button>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); handleDelete(); }}
          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          aria-label={`Delete ${category.name}`}
          tabIndex={-1}
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

export const CategoryNode = memo(CategoryNodeInner);

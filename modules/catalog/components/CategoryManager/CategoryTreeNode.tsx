/**
 * CategoryTreeNode — Single recursive tree node component
 * Renders one category row with connector lines, icon, name, badges, and actions.
 * Recursively renders children with animated expand/collapse.
 *
 * Performance: wrapped in React.memo, all handlers via useCallback.
 * Accessibility: role="treeitem", aria-expanded, keyboard navigation.
 */
'use client';

import { memo, useCallback, useRef, useEffect } from 'react';
import { ChevronRight, Folder } from 'lucide-react';
import { DynamicLucideIcon } from './DynamicLucideIcon';
import { CategoryTreeConnector } from './CategoryTreeConnector';
import { CategoryNodeBadges } from './CategoryNodeBadges';
import { CategoryNodeActions } from './CategoryNodeActions';
import { INDENT_PER_LEVEL } from '../../constants/category.constants';
import { highlightText } from '../../utils/category.utils';
import type { CategoryTreeNode as CategoryTreeNodeType } from '../../types/category.types';

// ── Props ────────────────────────────────────────────────

interface CategoryTreeNodeProps {
  /** The category data for this node */
  category: CategoryTreeNodeType;
  /** Depth in the tree (0 = root) */
  depth: number;
  /** Whether this is the last sibling at its level */
  isLast: boolean;
  /** Whether this node is currently expanded */
  isExpanded: boolean;
  /** Whether this node matches the current search query */
  isMatched: boolean;
  /** Whether this node should show a temporary highlight */
  isHighlighted: boolean;
  /** Current search query string */
  searchQuery: string;
  /** Callback to toggle expand/collapse */
  onToggle: (id: number) => void;
  /** Callback when edit is requested */
  onEdit: (category: CategoryTreeNodeType) => void;
  /** Callback when delete is requested */
  onDelete: (category: CategoryTreeNodeType) => void;
  /** Callback when add child is requested */
  onAddChild: (parent: CategoryTreeNodeType) => void;
  /** Set of currently expanded node IDs */
  expandedIds: Set<number>;
  /** Set of matched node IDs (for search filtering) */
  matchedIds: Set<number>;
  /** Set of visible node IDs (matched + ancestors) */
  visibleIds: Set<number>;
  /** Currently highlighted node ID */
  highlightId: number | null;
  /**
   * Array tracking whether each ancestor is the last sibling.
   * Passed to connector for drawing vertical continuation lines.
   */
  ancestorIsLast: boolean[];
}

// ── Name text styles per level ───────────────────────────

function getNameClasses(level: number): string {
  switch (level) {
    case 1: return 'text-sm font-semibold text-gray-900';
    case 2: return 'text-sm font-medium text-gray-800';
    case 3: return 'text-sm font-normal text-gray-700';
    case 4: return 'text-xs font-normal text-gray-500';
    default: return 'text-xs font-normal text-gray-500';
  }
}

// ── Component ────────────────────────────────────────────

function CategoryTreeNodeInner({
  category,
  depth,
  isLast,
  isExpanded,
  isMatched,
  isHighlighted,
  searchQuery,
  onToggle,
  onEdit,
  onDelete,
  onAddChild,
  expandedIds,
  matchedIds,
  visibleIds,
  highlightId,
  ancestorIsLast,
}: CategoryTreeNodeProps) {
  const hasChildren = category.children.length > 0;
  const level = category.level ?? depth + 1;
  const nodeRef = useRef<HTMLDivElement>(null);
  const childrenId = `category-children-${category.id}`;

  // Auto-scroll highlighted node into view
  useEffect(() => {
    if (isHighlighted && nodeRef.current) {
      nodeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isHighlighted]);

  // ── Event handlers (stable references) ──

  const handleToggle = useCallback(() => {
    onToggle(category.id);
  }, [onToggle, category.id]);

  const handleRowClick = useCallback(() => {
    if (hasChildren) {
      onToggle(category.id);
    }
  }, [hasChildren, onToggle, category.id]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'Enter':
        case ' ':
          e.preventDefault();
          if (hasChildren) handleToggle();
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (hasChildren && !isExpanded) handleToggle();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (hasChildren && isExpanded) handleToggle();
          break;
        case 'ArrowDown': {
          e.preventDefault();
          const next = nodeRef.current?.parentElement?.nextElementSibling;
          const focusable = next?.querySelector<HTMLElement>('[role="treeitem"]');
          focusable?.focus();
          break;
        }
        case 'ArrowUp': {
          e.preventDefault();
          const prev = nodeRef.current?.parentElement?.previousElementSibling;
          const focusable = prev?.querySelector<HTMLElement>('[role="treeitem"]');
          focusable?.focus();
          break;
        }
      }
    },
    [hasChildren, isExpanded, handleToggle],
  );

  // ── Highlighted name with search match ──

  const nameSegments = searchQuery ? highlightText(category.name, searchQuery) : null;

  // ── Row background classes ──

  const rowBgClass = isHighlighted
    ? 'bg-yellow-50 ring-1 ring-yellow-300/60'
    : isMatched && searchQuery
      ? 'bg-amber-50/50'
      : 'hover:bg-gray-50/80';

  // Build the ancestor flags for children
  const childAncestorIsLast = [...ancestorIsLast, isLast];

  return (
    <div className="tree-node-wrapper" id={`category-node-${category.id}`}>
      {/* ── Node Row ── */}
      <div
        ref={nodeRef}
        role="treeitem"
        aria-level={level}
        aria-expanded={hasChildren ? isExpanded : undefined}
        aria-label={`${category.name}, level ${level}${hasChildren ? `, ${isExpanded ? 'expanded' : 'collapsed'}, ${category.children.length} children` : ''}`}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onClick={handleRowClick}
        className={`group relative flex items-center gap-2 px-3 min-h-9 rounded-lg cursor-pointer select-none
          transition-all duration-200
          ${rowBgClass}
          ${isHighlighted ? 'animate-highlight-fade' : ''}
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-1
        `}
        style={{
          paddingLeft: `${12 + depth * INDENT_PER_LEVEL}px`,
          borderLeft: category.theme_color
            ? `3px solid ${category.theme_color}`
            : '3px solid transparent',
        }}
      >
        {/* Connector Lines */}
        <CategoryTreeConnector
          depth={depth}
          isLast={isLast}
          hasChildren={hasChildren}
          isExpanded={isExpanded}
          ancestorIsLast={ancestorIsLast}
        />

        {/* Toggle Chevron */}
        {hasChildren ? (
          <button
            onClick={(e) => { e.stopPropagation(); handleToggle(); }}
            aria-controls={childrenId}
            aria-expanded={isExpanded}
            aria-label={isExpanded ? 'Collapse' : 'Expand'}
            className="w-5 h-5 flex items-center justify-center rounded-md text-gray-400 hover:text-violet-600 hover:bg-violet-50 transition-all shrink-0"
            tabIndex={-1}
          >
            <ChevronRight
              size={14}
              className={`transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}
            />
          </button>
        ) : (
          <span className="w-5 h-5 shrink-0" aria-hidden="true" />
        )}

        {/* Node Icon */}
        <div className="w-5 h-5 flex items-center justify-center shrink-0 text-gray-400">
          {category.icon && category.icon.startsWith('http') ? (
            <img
              src={category.icon}
              alt=""
              className="w-5 h-5 rounded object-cover"
              loading="lazy"
            />
          ) : category.icon ? (
            <DynamicLucideIcon
              name={category.icon}
              size={16}
              style={category.theme_color ? { color: category.theme_color } : undefined}
            />
          ) : (
            <Folder
              size={16}
              style={category.theme_color ? { color: category.theme_color } : undefined}
            />
          )}
        </div>

        {/* Category Name */}
        <span
          className={`truncate min-w-0 flex-1 ${getNameClasses(level)}`}
          title={category.name}
        >
          {nameSegments
            ? nameSegments.map((seg, i) =>
                seg.highlighted ? (
                  <mark
                    key={i}
                    className="bg-yellow-200 text-yellow-900 rounded-sm px-0.5"
                  >
                    {seg.text}
                  </mark>
                ) : (
                  <span key={i}>{seg.text}</span>
                ),
              )
            : category.name}
        </span>

        {/* Theme Color Indicator */}
        {category.theme_color && (
          <span
            className="w-2 h-2 rounded-full shrink-0 ring-1 ring-black/10"
            style={{ backgroundColor: category.theme_color }}
            title={`Theme: ${category.theme_color}`}
            aria-hidden="true"
          />
        )}

        {/* Badges */}
        <CategoryNodeBadges
          level={level}
          isActive={category.is_active}
          isFeatured={category.is_featured}
          showInHomepage={category.show_in_homepage}
          showInMenu={category.show_in_menu}
          productCount={category.product_count}
        />

        {/* Actions */}
        <CategoryNodeActions
          category={category}
          onEdit={onEdit}
          onDelete={onDelete}
          onAddChild={onAddChild}
        />
      </div>

      {/* ── Children (animated expand/collapse) ── */}
      {hasChildren && (
        <div
          id={childrenId}
          role="group"
          aria-label={`${category.name} subcategories`}
          className={`overflow-hidden transition-all duration-200 ease-in-out ${
            isExpanded
              ? 'grid grid-rows-[1fr] opacity-100'
              : 'grid grid-rows-[0fr] opacity-0 pointer-events-none'
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            {category.children.map((child, index) => {
              // Skip invisible nodes when searching
              if (
                searchQuery &&
                visibleIds.size > 0 &&
                !visibleIds.has(child.id)
              ) {
                return null;
              }

              const childIsLast = index === category.children.length - 1;

              return (
                <CategoryTreeNodeComponent
                  key={child.id}
                  category={child}
                  depth={depth + 1}
                  isLast={childIsLast}
                  isExpanded={expandedIds.has(child.id)}
                  isMatched={matchedIds.has(child.id)}
                  isHighlighted={highlightId === child.id}
                  searchQuery={searchQuery}
                  onToggle={onToggle}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onAddChild={onAddChild}
                  expandedIds={expandedIds}
                  matchedIds={matchedIds}
                  visibleIds={visibleIds}
                  highlightId={highlightId}
                  ancestorIsLast={childAncestorIsLast}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// Memoize with shallow prop comparison
export const CategoryTreeNodeComponent = memo(CategoryTreeNodeInner);

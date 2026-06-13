/**
 * CategoryTreeConnector — Visual tree connector lines
 * Renders vertical and horizontal lines that create a file-explorer tree appearance.
 * Uses absolute-positioned div elements with borders (not ASCII characters).
 *
 * Visual representation:
 * ├── Node (not last sibling — vertical line continues)
 * │   ├── Child
 * │   └── Last child
 * └── Last sibling (vertical line ends)
 */
'use client';

import { memo } from 'react';

interface CategoryTreeConnectorProps {
  /** Current depth level (0 = root, no connectors) */
  depth: number;
  /** Whether this node is the last sibling at its level */
  isLast: boolean;
  /** Whether this node has children */
  hasChildren: boolean;
  /** Whether children are expanded */
  isExpanded: boolean;
  /**
   * Array indicating whether each ancestor at each depth level
   * is the last sibling. Used to determine where vertical
   * continuation lines should be drawn.
   * Index 0 = root level ancestor, last index = parent of current node.
   */
  ancestorIsLast?: boolean[];
}

/** Height of each row in pixels (matches h-9 = 36px) */
const ROW_HEIGHT = 36;
/** Width of each indentation level in pixels */
const INDENT_WIDTH = 24;
/** Line color classes */
const LINE_COLOR = 'border-gray-200 dark:border-gray-700';

function CategoryTreeConnectorInner({
  depth,
  isLast,
  hasChildren,
  isExpanded,
  ancestorIsLast = [],
}: CategoryTreeConnectorProps) {
  // No connectors for root level nodes
  if (depth === 0) return null;

  return (
    <div
      className="absolute inset-0 pointer-events-none"
      aria-hidden="true"
    >
      {/* Ancestor vertical continuation lines */}
      {ancestorIsLast.slice(0, -1).map((isAncestorLast, i) => {
        // Skip root level (i=0) — no lines for root ancestors
        if (i === 0) return null;
        // If ancestor was the last child, no continuation line
        if (isAncestorLast) return null;

        return (
          <div
            key={`vline-${i}`}
            className={`absolute top-0 bottom-0 border-l ${LINE_COLOR}`}
            style={{
              left: `${i * INDENT_WIDTH + 12}px`,
            }}
          />
        );
      })}

      {/* Current node's vertical line (from top to center for ├── or └──) */}
      <div
        className={`absolute border-l ${LINE_COLOR}`}
        style={{
          left: `${(depth - 1) * INDENT_WIDTH + 12}px`,
          top: 0,
          height: isLast ? `${ROW_HEIGHT / 2}px` : '100%',
        }}
      />

      {/* Horizontal line (from vertical line to node content) */}
      <div
        className={`absolute border-t ${LINE_COLOR}`}
        style={{
          left: `${(depth - 1) * INDENT_WIDTH + 12}px`,
          top: `${ROW_HEIGHT / 2}px`,
          width: `${INDENT_WIDTH / 2}px`,
        }}
      />
    </div>
  );
}

export const CategoryTreeConnector = memo(CategoryTreeConnectorInner);

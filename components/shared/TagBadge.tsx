/**
 * TagBadge — Reusable tag badge with icon, color, and optional remove button
 */

'use client';

import { X } from 'lucide-react';

// ─── Tag Configuration ──────────────────────────────────────────

export const TAG_CONFIG: Record<string, {
  label: string;
  icon: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  dotColor: string;
}> = {
  organic: {
    label: 'Organic',
    icon: '🌿',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-700',
    borderClass: 'border-emerald-200',
    dotColor: 'bg-emerald-500',
  },
  new: {
    label: 'New',
    icon: '✨',
    bgClass: 'bg-blue-50',
    textClass: 'text-blue-700',
    borderClass: 'border-blue-200',
    dotColor: 'bg-blue-500',
  },
  bestseller: {
    label: 'Bestseller',
    icon: '🔥',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-700',
    borderClass: 'border-amber-200',
    dotColor: 'bg-amber-500',
  },
  premium: {
    label: 'Premium',
    icon: '👑',
    bgClass: 'bg-purple-50',
    textClass: 'text-purple-700',
    borderClass: 'border-purple-200',
    dotColor: 'bg-purple-500',
  },
  sale: {
    label: 'Sale',
    icon: '🏷️',
    bgClass: 'bg-red-50',
    textClass: 'text-red-700',
    borderClass: 'border-red-200',
    dotColor: 'bg-red-500',
  },
  imported: {
    label: 'Imported',
    icon: '🌍',
    bgClass: 'bg-cyan-50',
    textClass: 'text-cyan-700',
    borderClass: 'border-cyan-200',
    dotColor: 'bg-cyan-500',
  },
  local: {
    label: 'Local',
    icon: '📍',
    bgClass: 'bg-orange-50',
    textClass: 'text-orange-700',
    borderClass: 'border-orange-200',
    dotColor: 'bg-orange-500',
  },
  featured: {
    label: 'Featured',
    icon: '⭐',
    bgClass: 'bg-yellow-50',
    textClass: 'text-yellow-700',
    borderClass: 'border-yellow-200',
    dotColor: 'bg-yellow-500',
  },
  seasonal: {
    label: 'Seasonal',
    icon: '🍂',
    bgClass: 'bg-teal-50',
    textClass: 'text-teal-700',
    borderClass: 'border-teal-200',
    dotColor: 'bg-teal-500',
  },
};

/** All available tag keys */
export const ALL_TAGS = Object.keys(TAG_CONFIG);

// ─── Component ──────────────────────────────────────────────────

interface TagBadgeProps {
  tag: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline';
  removable?: boolean;
  onRemove?: () => void;
  onClick?: () => void;
  selected?: boolean;
  count?: number;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'text-[10px] px-1.5 py-0.5 gap-0.5',
  md: 'text-xs px-2 py-0.5 gap-1',
  lg: 'text-sm px-2.5 py-1 gap-1.5',
};

export function TagBadge({
  tag,
  size = 'md',
  variant = 'default',
  removable = false,
  onRemove,
  onClick,
  selected = false,
  count,
  className = '',
}: TagBadgeProps) {
  const config = TAG_CONFIG[tag] || {
    label: tag.charAt(0).toUpperCase() + tag.slice(1),
    icon: '🏷️',
    bgClass: 'bg-gray-50',
    textClass: 'text-gray-700',
    borderClass: 'border-gray-200',
    dotColor: 'bg-gray-400',
  };

  const isOutline = variant === 'outline';

  const baseClasses = [
    'inline-flex items-center rounded-full font-medium border transition-all duration-200',
    SIZE_CLASSES[size],
    isOutline
      ? `bg-white ${config.textClass} ${config.borderClass} hover:${config.bgClass}`
      : `${config.bgClass} ${config.textClass} ${config.borderClass}`,
    selected ? 'ring-2 ring-offset-1 ring-blue-500' : '',
    onClick ? 'cursor-pointer hover:shadow-sm active:scale-95' : '',
    className,
  ].join(' ');

  return (
    <span
      className={baseClasses}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') onClick(); } : undefined}
    >
      <span className="flex-shrink-0">{config.icon}</span>
      <span>{config.label}</span>
      {count !== undefined && (
        <span className="opacity-60 tabular-nums">({count})</span>
      )}
      {removable && onRemove && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="flex-shrink-0 ml-0.5 rounded-full p-0.5 hover:bg-black/10 transition-colors"
          aria-label={`Remove ${config.label} tag`}
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
}

/** Renders a list of tag badges inline */
export function TagBadgeList({
  tags,
  size = 'sm',
  removable = false,
  onRemove,
  maxDisplay = 5,
}: {
  tags: string[];
  size?: 'sm' | 'md' | 'lg';
  removable?: boolean;
  onRemove?: (tag: string) => void;
  maxDisplay?: number;
}) {
  const visible = tags.slice(0, maxDisplay);
  const overflow = tags.length - maxDisplay;

  return (
    <div className="flex flex-wrap gap-1 items-center">
      {visible.map((tag) => (
        <TagBadge
          key={tag}
          tag={tag}
          size={size}
          removable={removable}
          onRemove={onRemove ? () => onRemove(tag) : undefined}
        />
      ))}
      {overflow > 0 && (
        <span className="text-xs text-gray-500 font-medium">+{overflow}</span>
      )}
    </div>
  );
}

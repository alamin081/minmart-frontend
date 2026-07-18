/**
 * DynamicLucideIcon — Renders a Lucide icon by name string.
 * Uses lucide-react's `icons` map for direct lookup.
 * Falls back to a HelpCircle icon for unknown/invalid names.
 */
'use client';

import { memo, useMemo } from 'react';
import { HelpCircle, icons } from 'lucide-react';
import type { LucideProps } from 'lucide-react';

/**
 * Convert kebab-case or space-separated names to PascalCase.
 * e.g. "cup-soda" → "CupSoda", "arrow left" → "ArrowLeft"
 * Also handles already-PascalCase input ("CupSoda" → "CupSoda").
 */
function toPascalCase(str: string): string {
  // If it already looks like PascalCase (starts with uppercase, no hyphens/spaces), return as-is
  if (/^[A-Z][a-zA-Z0-9]*$/.test(str)) {
    return str;
  }
  return str
    .split(/[-_\s]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
}

interface DynamicLucideIconProps extends LucideProps {
  /** Icon name — PascalCase (e.g. "CupSoda") or kebab-case (e.g. "cup-soda") */
  name: string;
}

export const DynamicLucideIcon = memo(function DynamicLucideIcon({
  name,
  ...props
}: DynamicLucideIconProps) {
  const IconComponent = useMemo(() => {
    if (!name) return null;
    const pascalName = toPascalCase(name.trim());
    return (icons as Record<string, React.ComponentType<LucideProps>>)[pascalName] ?? null;
  }, [name]);

  if (!IconComponent) {
    // Unknown icon name — show fallback
    return <HelpCircle {...props} className={`${props.className ?? ''} text-amber-400`.trim()} />;
  }

  return <IconComponent {...props} />;
});

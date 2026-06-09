/**
 * UnitSelector — Grouped dropdown for all 25 unit types
 * Groups: Weight, Volume, Count, Packaging, Containers, Small Pack, Grouping
 */
'use client';

import { UnitType, UNIT_LABELS, UNIT_GROUPS } from '@/types/product.types';

interface UnitSelectorProps {
  value: string;
  onChange: (value: UnitType) => void;
  className?: string;
  error?: boolean;
}

export function UnitSelector({ value, onChange, className = '', error = false }: UnitSelectorProps) {
  const baseClass = [
    'w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all appearance-none bg-white',
    error
      ? 'border-red-300 focus:border-red-400 focus:ring-red-100 bg-red-50/30'
      : 'border-gray-200 focus:border-violet-400 focus:ring-violet-100',
    className,
  ].join(' ');

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as UnitType)}
      className={baseClass}
    >
      <option value="" disabled>Select unit</option>
      {UNIT_GROUPS.map((group) => (
        <optgroup key={group.label} label={group.label}>
          {group.units.map((u) => (
            <option key={u} value={u}>{UNIT_LABELS[u]}</option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

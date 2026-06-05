/**
 * QuickAddVariants — Template buttons for common variant sets
 * Used in ProductForm to quickly populate variant rows
 */
'use client';

import { UnitType, UNIT_LABELS } from '@/types/product.types';
import { Zap } from 'lucide-react';

interface QuickVariantTemplate {
  label: string;
  emoji: string;
  variants: Array<{ quantity: number; unit: UnitType }>;
}

const TEMPLATES: QuickVariantTemplate[] = [
  {
    label: 'Grocery (Weight)',
    emoji: '🌾',
    variants: [
      { quantity: 250, unit: UnitType.GM },
      { quantity: 500, unit: UnitType.GM },
      { quantity: 1, unit: UnitType.KG },
      { quantity: 5, unit: UnitType.KG },
    ],
  },
  {
    label: 'Liquids',
    emoji: '🧴',
    variants: [
      { quantity: 250, unit: UnitType.ML },
      { quantity: 500, unit: UnitType.ML },
      { quantity: 1, unit: UnitType.LTR },
      { quantity: 2, unit: UnitType.LTR },
    ],
  },
  {
    label: 'Countable',
    emoji: '🔢',
    variants: [
      { quantity: 6, unit: UnitType.PC },
      { quantity: 12, unit: UnitType.PC },
      { quantity: 1, unit: UnitType.DOZEN },
    ],
  },
  {
    label: 'Bottles',
    emoji: '🍶',
    variants: [
      { quantity: 1, unit: UnitType.BOTTLE },
      { quantity: 6, unit: UnitType.BOTTLE },
      { quantity: 1, unit: UnitType.CARTON },
    ],
  },
];

interface QuickAddVariantsProps {
  onSelectTemplate: (variants: Array<{ quantity: number; unit: UnitType }>) => void;
}

export function QuickAddVariants({ onSelectTemplate }: QuickAddVariantsProps) {
  return (
    <div className="border border-dashed border-violet-200 bg-violet-50/30 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Zap size={14} className="text-violet-500" />
        <span className="text-xs font-bold text-violet-700 uppercase tracking-wide">
          Quick Templates
        </span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {TEMPLATES.map((template) => (
          <button
            key={template.label}
            type="button"
            onClick={() => onSelectTemplate(template.variants)}
            className="flex flex-col items-start p-3 rounded-lg border border-violet-100 bg-white hover:border-violet-300 hover:shadow-sm transition-all text-left group"
          >
            <div className="flex items-center gap-1.5">
              <span className="text-base">{template.emoji}</span>
              <span className="text-xs font-semibold text-gray-700 group-hover:text-violet-700 transition-colors">
                {template.label}
              </span>
            </div>
            <span className="text-[10px] text-gray-400 mt-1 leading-tight">
              {template.variants.map((v) => `${v.quantity} ${UNIT_LABELS[v.unit]}`).join(', ')}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

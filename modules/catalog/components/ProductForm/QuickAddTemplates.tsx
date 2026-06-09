/**
 * QuickAddTemplates — Template buttons for common variant configurations
 * Weight Pack, Liquid Pack, Count Pack, Custom
 */
'use client';

import { Scale, Droplets, Hash, Plus } from 'lucide-react';
import type { UnitType } from '@/types/product.types';

interface TemplateVariant {
  quantity: number;
  unit: UnitType;
}

interface QuickAddTemplatesProps {
  onSelectTemplate: (variants: TemplateVariant[]) => void;
  onAddCustom: () => void;
}

const TEMPLATES: { label: string; icon: React.ReactNode; color: string; variants: TemplateVariant[] }[] = [
  {
    label: 'Weight Pack',
    icon: <Scale size={16} />,
    color: 'from-amber-500 to-orange-500',
    variants: [
      { quantity: 250, unit: 'gm' as UnitType },
      { quantity: 500, unit: 'gm' as UnitType },
      { quantity: 1, unit: 'kg' as UnitType },
      { quantity: 5, unit: 'kg' as UnitType },
    ],
  },
  {
    label: 'Liquid Pack',
    icon: <Droplets size={16} />,
    color: 'from-blue-500 to-cyan-500',
    variants: [
      { quantity: 250, unit: 'ml' as UnitType },
      { quantity: 500, unit: 'ml' as UnitType },
      { quantity: 1, unit: 'ltr' as UnitType },
      { quantity: 2, unit: 'ltr' as UnitType },
    ],
  },
  {
    label: 'Count Pack',
    icon: <Hash size={16} />,
    color: 'from-emerald-500 to-teal-500',
    variants: [
      { quantity: 6, unit: 'pc' as UnitType },
      { quantity: 12, unit: 'pc' as UnitType },
      { quantity: 1, unit: 'dozen' as UnitType },
    ],
  },
];

export function QuickAddTemplates({ onSelectTemplate, onAddCustom }: QuickAddTemplatesProps) {
  return (
    <div className="bg-gradient-to-r from-violet-50 to-indigo-50 rounded-xl border border-violet-100 p-4">
      <p className="text-xs font-bold text-violet-700 uppercase tracking-wide mb-3">
        ⚡ Quick Add Templates
      </p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {TEMPLATES.map((t) => (
          <button
            key={t.label}
            type="button"
            onClick={() => onSelectTemplate(t.variants)}
            className="flex items-center gap-2 px-3 py-2.5 bg-white rounded-lg border border-gray-200 hover:border-violet-300 hover:shadow-sm transition-all group"
          >
            <div className={`p-1.5 rounded-md bg-gradient-to-br ${t.color} text-white`}>
              {t.icon}
            </div>
            <div className="text-left">
              <p className="text-xs font-bold text-gray-700 group-hover:text-violet-700 transition-colors">
                {t.label}
              </p>
              <p className="text-[10px] text-gray-400">
                {t.variants.length} variants
              </p>
            </div>
          </button>
        ))}
        <button
          type="button"
          onClick={onAddCustom}
          className="flex items-center gap-2 px-3 py-2.5 bg-white rounded-lg border-2 border-dashed border-gray-200 hover:border-violet-300 transition-all group"
        >
          <div className="p-1.5 rounded-md bg-gray-100 text-gray-400 group-hover:bg-violet-100 group-hover:text-violet-600 transition-colors">
            <Plus size={16} />
          </div>
          <div className="text-left">
            <p className="text-xs font-bold text-gray-500 group-hover:text-violet-700 transition-colors">
              Custom
            </p>
            <p className="text-[10px] text-gray-400">
              Blank variant
            </p>
          </div>
        </button>
      </div>
    </div>
  );
}

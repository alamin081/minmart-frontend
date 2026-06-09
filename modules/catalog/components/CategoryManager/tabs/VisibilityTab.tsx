/**
 * VisibilityTab — Navigation menu, homepage, featured toggles
 */
'use client';

import { Menu, Home, Star, AlertTriangle } from 'lucide-react';
import type { UseFormRegister, UseFormWatch } from 'react-hook-form';
import type { CategoryFormValues } from '../../../types/category.types';

interface VisibilityTabProps {
  register: UseFormRegister<CategoryFormValues>;
  watch: UseFormWatch<CategoryFormValues>;
}

interface ToggleCardProps {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  register: ReturnType<UseFormRegister<CategoryFormValues>>;
  children?: React.ReactNode;
}

function ToggleCard({ id, icon, title, description, checked, register: reg, children }: ToggleCardProps) {
  return (
    <div className={`border rounded-xl p-5 transition-colors ${checked ? 'border-violet-200 bg-violet-50/30' : 'border-gray-200 bg-white'}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${checked ? 'bg-violet-100 text-violet-600' : 'bg-gray-100 text-gray-400'}`}>
            {icon}
          </div>
          <div>
            <label htmlFor={id} className="text-sm font-semibold text-gray-800 cursor-pointer">
              {title}
            </label>
            <p className="text-xs text-gray-500 mt-0.5">{description}</p>
          </div>
        </div>
        <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
          <input id={id} type="checkbox" className="sr-only peer" {...reg} />
          <div className="w-10 h-6 bg-gray-200 peer-focus:ring-2 peer-focus:ring-violet-200 rounded-full peer peer-checked:bg-violet-600 transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full" />
        </label>
      </div>
      {children}
    </div>
  );
}

export function VisibilityTab({ register, watch }: VisibilityTabProps) {
  const showInMenu = watch('showInMenu');
  const showInHomepage = watch('showInHomepage');
  const isFeatured = watch('isFeatured');

  return (
    <div className="space-y-4">
      <ToggleCard
        id="cat-menu"
        icon={<Menu size={18} />}
        title="Show in Navigation Menu"
        description="Customers will see this category in the site header navigation"
        checked={showInMenu}
        register={register('showInMenu')}
      />

      <ToggleCard
        id="cat-homepage"
        icon={<Home size={18} />}
        title="Show on Homepage"
        description="Appears in the categories grid on the homepage"
        checked={showInHomepage}
        register={register('showInHomepage')}
      >
        {showInHomepage && (
          <div className="mt-3 ml-12">
            <label htmlFor="cat-homepage-order" className="block text-xs font-medium text-gray-500 mb-1">
              Homepage Display Order
            </label>
            <input
              id="cat-homepage-order"
              type="number"
              {...register('sortOrder', { valueAsNumber: true })}
              min={0}
              className="w-24 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            />
            <p className="text-[11px] text-gray-400 mt-1">Lower number = shown closer to beginning</p>
          </div>
        )}
      </ToggleCard>

      <ToggleCard
        id="cat-featured"
        icon={<Star size={18} />}
        title="Featured Category"
        description="Marked as featured — can be used for promotions and spotlights"
        checked={isFeatured}
        register={register('isFeatured')}
      />

      {/* Warning note */}
      <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
        <AlertTriangle size={14} className="text-amber-500 mt-0.5 shrink-0" />
        <p className="text-xs text-amber-700">
          Deactivating a category only hides it from navigation and category pages. Products remain active and appear in search.
        </p>
      </div>
    </div>
  );
}

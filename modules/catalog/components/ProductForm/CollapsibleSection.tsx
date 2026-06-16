/**
 * CollapsibleSection — Reusable collapsible section with header, subtitle, chevron
 * Used for Product Highlights, Bangladesh Info, Manufacturer, Seller sections
 */
'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface CollapsibleSectionProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  gradientFrom?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export function CollapsibleSection({
  title,
  subtitle,
  icon,
  gradientFrom = 'from-gray-50',
  defaultOpen = false,
  children,
}: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full px-6 py-4 border-b border-gray-100 bg-gradient-to-r ${gradientFrom} to-white flex items-center justify-between group hover:bg-opacity-80 transition-colors`}
      >
        <div className="flex items-center gap-2">
          {icon}
          <div className="text-left">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">{title}</h3>
            {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
          </div>
        </div>
        <ChevronDown
          size={18}
          className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? 'grid grid-rows-[1fr] opacity-100' : 'grid grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="p-6 space-y-5">{children}</div>
        </div>
      </div>
    </div>
  );
}

/**
 * CategoryIcons — Horizontal scrollable category icon row for homepage
 * Shows L1 root categories as circular icons with names
 */
'use client';

import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Category } from '@/types/product.types';

interface CategoryIconsProps {
  categories: Category[];
  onSelect: (id: number) => void;
}

// Color palette for category avatars
const AVATAR_COLORS = [
  'from-pink-400 to-rose-500',
  'from-violet-400 to-purple-500',
  'from-blue-400 to-indigo-500',
  'from-emerald-400 to-teal-500',
  'from-amber-400 to-orange-500',
  'from-cyan-400 to-sky-500',
  'from-fuchsia-400 to-pink-500',
  'from-lime-400 to-green-500',
];

export function CategoryIcons({ categories, onSelect }: CategoryIconsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    scrollRef.current?.scrollBy({ left: dir === 'left' ? -200 : 200, behavior: 'smooth' });
  };

  if (categories.length === 0) return null;

  return (
    <section className="py-5">
      <div className="flex items-center justify-between mb-4 px-1">
        <h2 className="text-base font-bold text-gray-900">Shop by Category</h2>
        <div className="flex gap-1">
          <button onClick={() => scroll('left')} className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors">
            <ChevronLeft size={16} className="text-gray-600" />
          </button>
          <button onClick={() => scroll('right')} className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors">
            <ChevronRight size={16} className="text-gray-600" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory"
      >
        {categories.map((cat, idx) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className="snap-start flex-shrink-0 flex flex-col items-center gap-2 w-20 group"
          >
            {/* Avatar */}
            <div className={`w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow-md group-hover:shadow-lg group-hover:scale-105 transition-all duration-200`}>
              {cat.image_url ? (
                <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover" />
              ) : (
                <div className={`w-full h-full bg-gradient-to-br ${AVATAR_COLORS[idx % AVATAR_COLORS.length]} flex items-center justify-center`}>
                  <span className="text-white text-lg font-bold">{cat.name.charAt(0)}</span>
                </div>
              )}
            </div>
            {/* Name */}
            <span className="text-[11px] font-medium text-gray-700 text-center leading-tight line-clamp-2 group-hover:text-pink-600 transition-colors">
              {cat.name}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

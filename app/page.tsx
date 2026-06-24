/**
 * ============================================================
 * Home Page — Zepto-style layout
 * 1. Category icons row (L1 navigation)
 * 2. Featured collection sections (horizontal product scrolls)
 * 3. All Products grid (bottom)
 * ============================================================
 */

'use client';

import { StorefrontShell } from '@/components/layouts/StorefrontShell';
import { CategoryIconsRow } from '@/components/homepage/CategoryIconsRow';
import { FeaturedCollections } from '@/components/shared/FeaturedCollections';
import { AllProductsGrid } from '@/components/homepage/AllProductsGrid';

export default function HomePage() {
  return (
    <StorefrontShell>
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-4 space-y-4">
        {/* Section 1: Category Icons Row (L1 Navigation Shortcuts) */}
        <CategoryIconsRow />

        {/* Section 2: Featured Collection Sections (Zepto-style horizontal scrolls) */}
        <FeaturedCollections />

        {/* Section 3: All Products Grid (Unified Single Product Feed) */}
        <div className="border-t border-gray-100 pt-6">
          <AllProductsGrid />
        </div>
      </div>
    </StorefrontShell>
  );
}

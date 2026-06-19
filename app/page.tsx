/**
 * ============================================================
 * Home Page — Simplified All Products View
 * L1 categories route to /categories/[slug] via CategoryIconsRow
 * ============================================================
 */

'use client';

import { StorefrontShell } from '@/components/layouts/StorefrontShell';
import { FeaturedCollections } from '@/components/shared/FeaturedCollections';
import { CategoryIconsRow } from '@/components/homepage/CategoryIconsRow';
import { AllProductsGrid } from '@/components/homepage/AllProductsGrid';

export default function HomePage() {
  return (
    <StorefrontShell>
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-4 space-y-6">
        {/* Featured Collections Banner */}
        <FeaturedCollections />

        {/* Section 1: Category Icons Row (L1 Navigation Shortcuts) */}
        <CategoryIconsRow />

        {/* Section 2: All Products Grid (Unified Single Product Feed) */}
        <div className="border-t border-gray-100 pt-6">
          <AllProductsGrid />
        </div>
      </div>
    </StorefrontShell>
  );
}

/**
 * ============================================================
 * Home Page — Zepto-style layout
 * 1. Category icons row (L1 navigation)
 * 2. Featured collection sections (horizontal product scrolls)
 * 3. All Products grid (bottom)
 * ============================================================
 */

'use client';

import { useEffect, useState } from 'react';
import { StorefrontShell } from '@/components/layouts/StorefrontShell';
import { CategoryIconsRow } from '@/components/homepage/CategoryIconsRow';
import { FeaturedCollections } from '@/components/shared/FeaturedCollections';
import { AllProductsGrid } from '@/components/homepage/AllProductsGrid';
import { useLocationStore } from '@/stores/location.store';
import LocationModal from '@/components/location/LocationModal';

export default function HomePage() {
  const { is_location_set } = useLocationStore();
  const [showLocationModal, setShowLocationModal] = useState(false);

  // Auto-prompt if location not set yet (after 2 seconds)
  useEffect(() => {
    if (!is_location_set) {
      const timer = setTimeout(() => {
        setShowLocationModal(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [is_location_set]);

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

      {/* Auto location modal */}
      <LocationModal
        isOpen={showLocationModal}
        onClose={() => setShowLocationModal(false)}
      />
    </StorefrontShell>
  );
}

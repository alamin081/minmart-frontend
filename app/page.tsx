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
import { DynamicLayoutSection } from '@/components/homepage/DynamicLayoutSection';
import { useLocationStore } from '@/stores/location.store';
import { useDetectLocation } from '@/hooks/useLocation';
import LocationModal from '@/components/location/LocationModal';

export default function HomePage() {
  const { is_location_set } = useLocationStore();
  const [showLocationModal, setShowLocationModal] = useState(false);
  const { detect } = useDetectLocation();

  // Auto-detect location on load or fallback to manual modal after 3 seconds
  useEffect(() => {
    if (!is_location_set) {
      // Attempt to detect location automatically
      detect();

      // Fallback: if user blocks permission or it fails, show the modal after 3 seconds
      const timer = setTimeout(() => {
        const currentStore = useLocationStore.getState();
        if (!currentStore.is_location_set) {
          setShowLocationModal(true);
        }
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [is_location_set, detect]);

  return (
    <StorefrontShell>
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-4 space-y-4">
        {/* Promo: Hero Top Banner */}
        <DynamicLayoutSection zone="HERO_TOP" />

        {/* Section 1: Category Icons Row (L1 Navigation Shortcuts) */}
        <CategoryIconsRow />

        {/* Promo: Hero Bottom Banner */}
        <DynamicLayoutSection zone="HERO_BOTTOM" />

        {/* Section 2: Featured Collection Sections (Zepto-style horizontal scrolls) */}
        <FeaturedCollections />

        {/* Promo: Mid Page Banner */}
        <DynamicLayoutSection zone="MID_PAGE" />

        {/* Section 3: All Products Grid (Unified Single Product Feed) */}
        <div className="border-t border-gray-100 pt-6">
          <AllProductsGrid />
        </div>

        {/* Promo: Bottom Banner */}
        <DynamicLayoutSection zone="BOTTOM" />
      </div>

      {/* Auto location modal */}
      <LocationModal
        isOpen={showLocationModal}
        onClose={() => setShowLocationModal(false)}
      />
    </StorefrontShell>
  );
}

/**
 * ============================================================
 * Storefront Shell — Public page layout with Header/Footer
 * Supports category filtering via CategoryBar + SubcategoryBar
 * ============================================================
 */

import { Header } from '@/components/navigation/Header';
import { Footer } from '@/components/layouts/Footer';
import { CategoryBar } from '@/components/navigation/CategoryBar';

interface StorefrontShellProps {
  children: React.ReactNode;
  showCategoryBar?: boolean;
  /** Category filtering props (optional — enables callback mode) */
  selectedCategoryId?: number | undefined;
  onCategorySelect?: (id: number | undefined) => void;
  /** Optional slot rendered below category bar (e.g. SubcategoryBar) */
  subcategorySlot?: React.ReactNode;
}

export function StorefrontShell({
  children,
  showCategoryBar = true,
  selectedCategoryId,
  onCategorySelect,
  subcategorySlot,
}: StorefrontShellProps) {
  return (
    <>
      <Header />
      {showCategoryBar && (
        <CategoryBar
          selectedCategoryId={selectedCategoryId}
          onCategorySelect={onCategorySelect}
        />
      )}
      {subcategorySlot && (
        <div className="fixed top-28 left-0 w-full z-30">
          {subcategorySlot}
        </div>
      )}
      <main className={`${subcategorySlot ? 'mt-[8.5rem]' : 'mt-28'} min-h-screen`}>
        {children}
      </main>
      <Footer />
    </>
  );
}

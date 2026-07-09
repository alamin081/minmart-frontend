/**
 * ============================================================
 * Storefront Shell — Public page layout with Header/Footer
 * Mobile: header is taller (2 rows), floating cart at bottom
 * Desktop: standard single-row header
 * CategoryBar is self-contained with route-based navigation
 * ============================================================
 */

import { Header } from '@/components/navigation/Header';
import { Footer } from '@/components/layouts/Footer';
import { CategoryBar } from '@/components/navigation/CategoryBar';
import { FloatingCartButton } from '@/components/navigation/FloatingCartButton';

interface StorefrontShellProps {
  children: React.ReactNode;
  showCategoryBar?: boolean;
}

export function StorefrontShell({
  children,
  showCategoryBar = true,
}: StorefrontShellProps) {
  return (
    <>
      <Header />
      {showCategoryBar && <CategoryBar />}
      {/* 
        Mobile: header ~ 94px (2 rows) + categorybar 48px = ~142px → mt-[142px]
        Desktop: header 64px + categorybar 48px = 112px → md:mt-28
        Without categorybar: mt-[94px] md:mt-16
      */}
      <main
        className={
          showCategoryBar
            ? 'mt-[142px] md:mt-28 min-h-screen bg-white'
            : 'mt-[94px] md:mt-16 min-h-screen bg-white'
        }
      >
        {children}
      </main>
      <Footer />
      <FloatingCartButton />
    </>
  );
}

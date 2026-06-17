/**
 * ============================================================
 * Storefront Shell — Public page layout with Header/Footer
 * CategoryBar is self-contained with route-based navigation
 * ============================================================
 */

import { Header } from '@/components/navigation/Header';
import { Footer } from '@/components/layouts/Footer';
import { CategoryBar } from '@/components/navigation/CategoryBar';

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
      <main className="mt-28 min-h-screen bg-white">
        {children}
      </main>
      <Footer />
    </>
  );
}

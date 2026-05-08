/**
 * ============================================================
 * Storefront Shell — Public page layout with Header/Footer
 * ============================================================
 */

import { Header } from '@/components/navigation/Header';
import { Footer } from '@/components/layouts/Footer';
import { CategoryBar } from '@/components/navigation/CategoryBar';

interface StorefrontShellProps {
  children: React.ReactNode;
  showCategoryBar?: boolean;
}

export function StorefrontShell({ children, showCategoryBar = true }: StorefrontShellProps) {
  return (
    <>
      <Header />
      {showCategoryBar && <CategoryBar />}
      <main className="mt-28 min-h-screen">
        {children}
      </main>
      <Footer />
    </>
  );
}

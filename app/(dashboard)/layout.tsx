/**
 * ============================================================
 * Dashboard Layout — Protected shell for all dashboard routes
 * ============================================================
 * Wraps children with AuthGuard + DashboardShell
 * No storefront Header/Footer — dashboard has its own shell
 */

'use client';

import { AuthGuard } from '@/lib/auth/auth-guard';
import { DashboardShell } from '@/components/layouts/DashboardShell';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <DashboardShell>{children}</DashboardShell>
    </AuthGuard>
  );
}

/**
 * Super Admin Inventory — Reuses StockOverviewPage from inventory module
 * Identical to Admin implementation with super-admin routing
 */
'use client';

import { StockOverviewPage } from '@/modules/inventory/components/StockOverview/StockOverviewPage';

export default function SuperAdminInventoryPage() {
  return <StockOverviewPage basePath="/dashboard/super-admin" />;
}

/**
 * Super Admin Inventory — Stock Movements Page
 */
'use client';

import { MovementsPage } from '@/modules/inventory/components/StockMovements/MovementsPage';

export default function SuperAdminMovementsPage() {
  return <MovementsPage basePath="/dashboard/super-admin" />;
}

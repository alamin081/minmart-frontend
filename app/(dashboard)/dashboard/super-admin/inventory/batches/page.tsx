/**
 * Super Admin Inventory — Batches Page
 */
'use client';

import { BatchesPage } from '@/modules/inventory/components/BatchManagement/BatchesPage';

export default function SuperAdminBatchesPage() {
  return <BatchesPage basePath="/dashboard/super-admin" />;
}

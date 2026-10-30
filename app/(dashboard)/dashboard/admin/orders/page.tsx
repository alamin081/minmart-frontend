/**
 * Admin Orders — thin wrapper over the shared OrdersListView.
 *
 * MANAGER is included to match the backend, where GET /orders is
 * @Roles(ADMIN, MANAGER) and SUPER_ADMIN passes via the RolesGuard
 * bypass. This guard is a navigation convenience only — the API
 * enforces access independently on every request.
 */
'use client';

import { RoleGuard } from '@/lib/auth/role-guard';
import { OrdersListView } from '@/modules/orders';

export default function AdminOrdersPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN', 'SUPER_ADMIN', 'MANAGER']}>
      <OrdersListView detailBasePath="/dashboard/admin/orders" />
    </RoleGuard>
  );
}

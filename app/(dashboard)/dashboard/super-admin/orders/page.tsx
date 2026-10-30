/**
 * Super Admin Orders — thin wrapper over the shared OrdersListView.
 *
 * This page's absence was why the sidebar's Sales → Orders link
 * (config/navigation.ts) returned a 404.
 */
'use client';

import { RoleGuard } from '@/lib/auth/role-guard';
import { OrdersListView } from '@/modules/orders';

export default function SuperAdminOrdersPage() {
  return (
    <RoleGuard allowedRoles={['SUPER_ADMIN']}>
      <OrdersListView detailBasePath="/dashboard/super-admin/orders" />
    </RoleGuard>
  );
}

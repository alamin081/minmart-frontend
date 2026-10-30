/**
 * Admin Customers — thin wrapper over the shared CustomersListView.
 *
 * MANAGER is deliberately absent. The backend allows a manager to read
 * GET /users and GET /users/:id/stats, but not GET /users/:id or
 * /addresses, so a manager would reach a detail page that cannot load.
 * SUPER_ADMIN passes the RolesGuard bypass on every one of them.
 *
 * This guard is a navigation convenience only — the API enforces
 * access independently on every request.
 */
'use client';

import { RoleGuard } from '@/lib/auth/role-guard';
import { CustomersListView } from '@/modules/users';
import { ROUTES } from '@/config/routes';

export default function AdminCustomersPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
      <CustomersListView detailBasePath={ROUTES.DASHBOARD.ADMIN.CUSTOMERS} />
    </RoleGuard>
  );
}

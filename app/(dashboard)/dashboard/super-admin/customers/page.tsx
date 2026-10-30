/**
 * Super Admin Customers — thin wrapper over the shared CustomersListView.
 *
 * Distinct from /super-admin/users, which manages every role and can
 * change roles and anonymise. This is the read-only customer view.
 */
'use client';

import { RoleGuard } from '@/lib/auth/role-guard';
import { CustomersListView } from '@/modules/users';
import { ROUTES } from '@/config/routes';

export default function SuperAdminCustomersPage() {
  return (
    <RoleGuard allowedRoles={['SUPER_ADMIN']}>
      <CustomersListView detailBasePath={ROUTES.DASHBOARD.SUPER_ADMIN.CUSTOMERS} />
    </RoleGuard>
  );
}

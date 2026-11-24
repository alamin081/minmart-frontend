/**
 * Super Admin Customer detail — thin wrapper over the shared view.
 */
'use client';

import { useParams } from 'next/navigation';
import { RoleGuard } from '@/lib/auth/role-guard';
import { CustomerDetailView } from '@/modules/users';
import { ROUTES } from '@/config/routes';

export default function SuperAdminCustomerDetailPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <RoleGuard allowedRoles={['SUPER_ADMIN']}>
      <CustomerDetailView
        customerId={Number(id)}
        listPath={ROUTES.DASHBOARD.SUPER_ADMIN.CUSTOMERS}
        ordersBasePath={ROUTES.DASHBOARD.SUPER_ADMIN.ORDERS}
      />
    </RoleGuard>
  );
}

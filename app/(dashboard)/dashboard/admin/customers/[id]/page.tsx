/**
 * Admin Customer detail — thin wrapper over the shared CustomerDetailView.
 */
'use client';

import { useParams } from 'next/navigation';
import { RoleGuard } from '@/lib/auth/role-guard';
import { CustomerDetailView } from '@/modules/users';
import { ROUTES } from '@/config/routes';

export default function AdminCustomerDetailPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <RoleGuard allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
      <CustomerDetailView
        customerId={Number(id)}
        listPath={ROUTES.DASHBOARD.ADMIN.CUSTOMERS}
        ordersBasePath={ROUTES.DASHBOARD.ADMIN.ORDERS}
      />
    </RoleGuard>
  );
}

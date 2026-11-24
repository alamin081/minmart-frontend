/**
 * Admin Order detail — thin wrapper over the shared OrderDetailView.
 */
'use client';

import { useParams } from 'next/navigation';
import { RoleGuard } from '@/lib/auth/role-guard';
import { OrderDetailView } from '@/modules/orders';

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <RoleGuard allowedRoles={['ADMIN', 'SUPER_ADMIN', 'MANAGER']}>
      <OrderDetailView orderId={Number(id)} listPath="/dashboard/admin/orders" />
    </RoleGuard>
  );
}

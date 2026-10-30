/**
 * Super Admin Order detail — thin wrapper over the shared
 * OrderDetailView.
 *
 * The previous implementation fetched with useState + useEffect and
 * rendered a single badge for order status with the payment method as
 * plain text, so a COD order read as paid once it reached DELIVERED.
 * OrderDetailView renders the two lifecycles as separate badges. The
 * unused paymentApi and deliveryApi imports are gone with it.
 */
'use client';

import { useParams } from 'next/navigation';
import { RoleGuard } from '@/lib/auth/role-guard';
import { OrderDetailView } from '@/modules/orders';

export default function SuperAdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <RoleGuard allowedRoles={['SUPER_ADMIN']}>
      <OrderDetailView orderId={Number(id)} listPath="/dashboard/super-admin/orders" />
    </RoleGuard>
  );
}

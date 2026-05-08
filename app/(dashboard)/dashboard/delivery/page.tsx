'use client';

import { RoleGuard } from '@/lib/auth/role-guard';
import { StatCard } from '@/components/shared/StatCard';

export default function DeliveryDashboard() {
  return (
    <RoleGuard allowedRoles={['DELIVERY_AGENT', 'ADMIN', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Delivery Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard title="Assigned" value="—" color="blue" icon="📦" />
          <StatCard title="In Transit" value="—" color="orange" icon="🚚" />
          <StatCard title="Delivered Today" value="—" color="green" icon="✅" />
        </div>
      </div>
    </RoleGuard>
  );
}

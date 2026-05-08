'use client';

import { RoleGuard } from '@/lib/auth/role-guard';
import { StatCard } from '@/components/shared/StatCard';

export default function ManagerDashboard() {
  return (
    <RoleGuard allowedRoles={['MANAGER', 'ADMIN', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Manager Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard title="Active Orders" value="—" color="blue" icon="📋" />
          <StatCard title="Low Stock Items" value="—" color="orange" icon="⚠️" />
          <StatCard title="Today's Sales" value="৳ —" color="green" icon="💰" />
        </div>
      </div>
    </RoleGuard>
  );
}

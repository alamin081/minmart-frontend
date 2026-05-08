'use client';

import { RoleGuard } from '@/lib/auth/role-guard';
import { StatCard } from '@/components/shared/StatCard';

export default function SuperAdminDashboard() {
  return (
    <RoleGuard allowedRoles={['SUPER_ADMIN']}>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Super Admin Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard title="Total Users" value="—" color="blue" icon="👥" />
          <StatCard title="Total Stores" value="—" color="green" icon="🏪" />
          <StatCard title="System Revenue" value="৳ —" color="purple" icon="💰" />
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">System Overview</h2>
          <p className="text-gray-500">Full system management panel. Connect to APIs to populate data.</p>
        </div>
      </div>
    </RoleGuard>
  );
}

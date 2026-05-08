'use client';

import { RoleGuard } from '@/lib/auth/role-guard';
import { StatCard } from '@/components/shared/StatCard';

export default function AdminDashboard() {
  return (
    <RoleGuard allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard title="Products" value="—" color="blue" icon="📦" />
          <StatCard title="Orders Today" value="—" color="green" icon="📋" />
          <StatCard title="Revenue" value="৳ —" color="purple" icon="💰" />
          <StatCard title="Pending Orders" value="—" color="orange" icon="⏳" />
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Recent Orders</h2>
          <p className="text-gray-500">Connect to order API to display recent orders here.</p>
        </div>
      </div>
    </RoleGuard>
  );
}

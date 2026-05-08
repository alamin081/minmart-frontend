'use client';

import { RoleGuard } from '@/guards/RoleGuard';

export default function AdminDashboard() {
  return (
    <RoleGuard allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard title="Products" value="—" color="blue" />
          <StatCard title="Orders Today" value="—" color="green" />
          <StatCard title="Revenue" value="৳ —" color="purple" />
          <StatCard title="Pending Orders" value="—" color="orange" />
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Recent Orders</h2>
          <p className="text-gray-500">Connect to order API to display recent orders here.</p>
        </div>
      </div>
    </RoleGuard>
  );
}

function StatCard({ title, value, color }: { title: string; value: string; color: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    green: 'bg-green-50 text-green-700 border-green-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200',
    orange: 'bg-orange-50 text-orange-700 border-orange-200',
  };
  return (
    <div className={`p-6 rounded-xl border ${colors[color] || colors.blue}`}>
      <p className="text-sm font-medium opacity-80">{title}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  );
}

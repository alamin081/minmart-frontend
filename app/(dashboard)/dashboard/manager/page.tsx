'use client';

import { RoleGuard } from '@/guards/RoleGuard';

export default function ManagerDashboard() {
  return (
    <RoleGuard allowedRoles={['MANAGER', 'ADMIN', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Manager Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard title="Active Orders" value="—" color="blue" />
          <StatCard title="Low Stock Items" value="—" color="orange" />
          <StatCard title="Today's Sales" value="৳ —" color="green" />
        </div>
      </div>
    </RoleGuard>
  );
}

function StatCard({ title, value, color }: { title: string; value: string; color: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    green: 'bg-green-50 text-green-700 border-green-200',
    orange: 'bg-orange-50 text-orange-700 border-orange-200',
  };
  return (
    <div className={`p-6 rounded-xl border ${colors[color] || colors.blue}`}>
      <p className="text-sm font-medium opacity-80">{title}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  );
}

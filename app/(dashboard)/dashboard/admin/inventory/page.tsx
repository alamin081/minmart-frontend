/**
 * Inventory Dashboard — KPI cards + low stock + recent activity
 */
'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useWarehouses, useProductInventory } from '@/modules/inventory/hooks';
import {
  Warehouse, Package, AlertTriangle, TrendingDown,
  ArrowRight, BarChart3, Boxes, ShieldAlert, Activity,
} from 'lucide-react';
import type { WarehouseStock } from '@/modules/inventory/types';

function KpiCard({ icon, label, value, sub, color }: { icon: React.ReactNode; label: string; value: string | number; sub?: string; color: string }) {
  const colors: Record<string, string> = {
    blue: 'from-blue-500 to-blue-600 shadow-blue-200',
    emerald: 'from-emerald-500 to-emerald-600 shadow-emerald-200',
    amber: 'from-amber-500 to-amber-600 shadow-amber-200',
    red: 'from-red-500 to-red-600 shadow-red-200',
    violet: 'from-violet-500 to-violet-600 shadow-violet-200',
    indigo: 'from-indigo-500 to-indigo-600 shadow-indigo-200',
  };
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center shadow-lg`}>
          {icon}
        </div>
        <span className="text-2xl font-bold text-gray-900">{value}</span>
      </div>
      <p className="text-sm font-semibold text-gray-600">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

export default function InventoryDashboardPage() {
  const { data: warehouses } = useWarehouses();
  // Use product 0 to get all — fallback: show empty state
  // In production, this would be a dedicated /inventory/overview endpoint
  const whCount = warehouses?.length || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-200">
              <BarChart3 className="text-white" size={22} />
            </div>
            Inventory Dashboard
          </h1>
          <p className="text-sm text-gray-400 mt-1 ml-[52px]">Real-time stock visibility across all warehouses</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={<Warehouse className="text-white" size={20} />} label="Warehouses" value={whCount} sub="Active locations" color="blue" />
        <KpiCard icon={<Boxes className="text-white" size={20} />} label="Total Variants" value="—" sub="Tracked inventory" color="emerald" />
        <KpiCard icon={<AlertTriangle className="text-white" size={20} />} label="Low Stock" value="—" sub="Below threshold" color="amber" />
        <KpiCard icon={<ShieldAlert className="text-white" size={20} />} label="Out of Stock" value="—" sub="Needs attention" color="red" />
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/dashboard/admin/inventory/warehouses" className="group bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md hover:border-blue-200 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                <Warehouse className="text-blue-600" size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-800">Warehouses</p>
                <p className="text-xs text-gray-400">Manage locations</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-gray-300 group-hover:text-blue-500 transition-colors" />
          </div>
        </Link>

        <Link href="/dashboard/admin/inventory/low-stock" className="group bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md hover:border-amber-200 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center group-hover:bg-amber-100 transition-colors">
                <TrendingDown className="text-amber-600" size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-800">Low Stock Alerts</p>
                <p className="text-xs text-gray-400">Items below threshold</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-gray-300 group-hover:text-amber-500 transition-colors" />
          </div>
        </Link>

        <Link href="/dashboard/admin/inventory/transfers" className="group bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                <Activity className="text-indigo-600" size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-800">Stock Movements</p>
                <p className="text-xs text-gray-400">Audit trail & transfers</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-gray-300 group-hover:text-indigo-500 transition-colors" />
          </div>
        </Link>
      </div>

      {/* Warehouse Overview Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Warehouse Overview</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Name</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Code</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Location</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Status</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!warehouses || warehouses.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-12">
                  <Warehouse className="mx-auto text-gray-300 mb-3" size={28} />
                  <p className="text-sm font-semibold text-gray-500">No warehouses yet</p>
                  <Link href="/dashboard/admin/inventory/warehouses" className="text-xs text-blue-600 hover:underline mt-1 inline-block">Create your first warehouse →</Link>
                </td></tr>
              ) : warehouses.map((w) => (
                <tr key={w.id} className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center"><Warehouse className="text-blue-500" size={14} /></div>
                      <span className="text-sm font-semibold text-gray-800">{w.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5"><code className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-lg font-mono">{w.code}</code></td>
                  <td className="px-5 py-3.5"><span className="text-sm text-gray-500">{w.location || '—'}</span></td>
                  <td className="px-5 py-3.5">
                    <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${w.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>{w.is_active ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Link href={`/dashboard/admin/inventory/warehouses/${w.id}/edit`} className="text-xs text-blue-600 hover:underline">Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/**
 * Export Center — Unified data export hub
 */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuditLogs } from '@/modules/system/hooks/useAuditLogs';
import { usePurchaseOrders } from '@/modules/procurement/hooks';
import { useSuppliers } from '@/modules/procurement/hooks';
import { useWarehouses } from '@/modules/inventory/hooks';
import { useCustomers, CUSTOMER_ROLE } from '@/modules/users';
import { exportToCSV, exportToJSON } from '@/modules/system/utils/exportUtils';
import {
  ArrowLeft, Download, FileText, Users, Warehouse, Shield,
  Loader2, CheckCircle, Package, UserCircle,
} from 'lucide-react';

interface ExportJob {
  id: string;
  label: string;
  icon: React.ReactNode;
  description: string;
  color: string;
}

const EXPORTS: ExportJob[] = [
  { id: 'audit', label: 'Audit Logs', icon: <Shield size={20} />, description: 'Full change history with user, action, and entity details', color: 'from-slate-600 to-slate-700' },
  { id: 'suppliers', label: 'Suppliers', icon: <Users size={20} />, description: 'All supplier records with contact info and status', color: 'from-teal-500 to-teal-600' },
  { id: 'purchase-orders', label: 'Purchase Orders', icon: <FileText size={20} />, description: 'PO list with supplier, warehouse, amounts, and status', color: 'from-blue-500 to-blue-600' },
  { id: 'warehouses', label: 'Warehouses', icon: <Warehouse size={20} />, description: 'All warehouse locations and configurations', color: 'from-indigo-500 to-indigo-600' },
  { id: 'customers', label: 'Customers', icon: <UserCircle size={20} />, description: 'Customer accounts with contact details and status', color: 'from-rose-500 to-rose-600' },
];

export default function ExportCenterPage() {
  const { data: auditData } = useAuditLogs({ page: 1, limit: 100 });
  const { data: suppliers } = useSuppliers();
  const { data: orders } = usePurchaseOrders();
  const { data: warehouses } = useWarehouses();
  // Pinned to the customer role, like the Customers screens.
  const { data: customerPage } = useCustomers({ page: 1, limit: 100, role: CUSTOMER_ROLE });
  const [exporting, setExporting] = useState<string | null>(null);
  const [completed, setCompleted] = useState<Set<string>>(new Set());

  const handleExport = async (id: string, format: 'csv' | 'json') => {
    setExporting(id);
    await new Promise((r) => setTimeout(r, 500)); // Simulate processing

    switch (id) {
      case 'audit': {
        const logs = auditData?.data || [];
        if (format === 'csv') exportToCSV('audit_logs', ['ID', 'Timestamp', 'User', 'Action', 'Entity Type', 'Entity ID', 'IP'], logs.map((l) => [l.id, l.created_at, l.user?.name || 'System', l.action, l.entity_type, l.entity_id, l.ip_address || '']));
        else exportToJSON('audit_logs', logs);
        break;
      }
      case 'suppliers': {
        const data = suppliers || [];
        if (format === 'csv') exportToCSV('suppliers', ['ID', 'Name', 'Contact', 'Phone', 'Email', 'Rating', 'Status'], data.map((s) => [s.id, s.name, s.contact_person || '', s.phone || '', s.email || '', s.rating, s.is_active ? 'Active' : 'Inactive']));
        else exportToJSON('suppliers', data);
        break;
      }
      case 'purchase-orders': {
        const data = orders || [];
        if (format === 'csv') exportToCSV('purchase_orders', ['ID', 'PO Number', 'Supplier', 'Warehouse', 'Status', 'Total', 'Created'], data.map((o) => [o.id, o.po_number, o.supplier?.name || '', o.warehouse?.name || '', o.status, o.total_amount, o.created_at]));
        else exportToJSON('purchase_orders', data);
        break;
      }
      case 'warehouses': {
        const data = warehouses || [];
        if (format === 'csv') exportToCSV('warehouses', ['ID', 'Name', 'Code', 'Location', 'Status'], data.map((w) => [w.id, w.name, w.code, w.location || '', w.is_active ? 'Active' : 'Inactive']));
        else exportToJSON('warehouses', data);
        break;
      }
      case 'customers': {
        // Contact and account fields only. The credential columns are
        // select:false server-side and are not in the Customer type,
        // so there is nothing here that could carry one.
        const data = customerPage?.data || [];
        if (format === 'csv') exportToCSV('customers', ['ID', 'Name', 'Phone', 'Email', 'Status', 'Joined'], data.map((c) => [c.id, c.full_name || '', c.phone, c.email || '', c.status, c.created_at]));
        else exportToJSON('customers', data);
        break;
      }
    }
    setExporting(null);
    setCompleted((p) => new Set(p).add(id));
    setTimeout(() => setCompleted((p) => { const n = new Set(p); n.delete(id); return n; }), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/admin" className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50"><ArrowLeft size={18} className="text-gray-500" /></Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-cyan-200"><Download className="text-white" size={22} /></div>
            Export Center
          </h1>
          <p className="text-sm text-gray-400 mt-1 ml-[52px]">Download data in CSV or JSON format</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {EXPORTS.map((ex) => (
          <div key={ex.id} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${ex.color} flex items-center justify-center text-white shadow-lg`}>{ex.icon}</div>
              <div>
                <h3 className="text-sm font-bold text-gray-800">{ex.label}</h3>
                <p className="text-xs text-gray-400">{ex.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
              <button onClick={() => handleExport(ex.id, 'csv')} disabled={exporting === ex.id}
                className="flex items-center gap-1.5 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-40 transition-all">
                {exporting === ex.id ? <Loader2 className="animate-spin" size={13} /> : <Download size={13} />} CSV
              </button>
              <button onClick={() => handleExport(ex.id, 'json')} disabled={exporting === ex.id}
                className="flex items-center gap-1.5 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-40 transition-all">
                {exporting === ex.id ? <Loader2 className="animate-spin" size={13} /> : <Package size={13} />} JSON
              </button>
              {completed.has(ex.id) && <span className="flex items-center gap-1 text-xs text-emerald-600 font-semibold ml-auto"><CheckCircle size={14} /> Downloaded</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

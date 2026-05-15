/**
 * Audit Logs Page — URL-synced filters, paginated, expandable diff, CSV export, saved views
 */
'use client';

import { useState, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useAuditLogs } from '@/modules/system/hooks/useAuditLogs';
import { useSavedViews } from '@/modules/system/hooks/useSavedViews';
import { exportToCSV } from '@/modules/system/utils/exportUtils';
import type { AuditLogFilters } from '@/modules/system/types';
import {
  Shield, Filter, ChevronLeft, ChevronRight, Clock, User,
  ArrowLeft, Download, Bookmark, BookmarkPlus, X, ChevronDown,
  History,
} from 'lucide-react';

const ENTITY_TYPES = ['product', 'inventory', 'order', 'user', 'category', 'supplier', 'purchase_order', 'warehouse'];
const ACTIONS = ['CREATE', 'UPDATE', 'DELETE', 'STATUS_CHANGE', 'RESTOCK', 'LOW_STOCK_ALERT', 'STOCK_CONFIRMED', 'STOCK_RELEASED'];

function actionColor(a: string) {
  if (a.includes('CREATE') || a.includes('RESTOCK')) return 'bg-emerald-50 text-emerald-700';
  if (a.includes('DELETE') || a.includes('CANCEL')) return 'bg-red-50 text-red-600';
  if (a.includes('ALERT') || a.includes('LOW')) return 'bg-amber-50 text-amber-700';
  if (a.includes('UPDATE') || a.includes('STATUS')) return 'bg-blue-50 text-blue-700';
  return 'bg-gray-100 text-gray-600';
}

function AuditLogsInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // URL-synced filters
  const filters: AuditLogFilters = {
    page: Number(searchParams.get('page')) || 1,
    limit: Number(searchParams.get('limit')) || 20,
    entity_type: searchParams.get('entity_type') || undefined,
    action: searchParams.get('action') || undefined,
    user_id: Number(searchParams.get('user_id')) || undefined,
  };

  const setFilter = useCallback((key: string, value: string | number | undefined) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value) params.delete(key); else params.set(key, String(value));
    if (key !== 'page') params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [searchParams, router, pathname]);

  const clearAll = useCallback(() => router.replace(pathname, { scroll: false }), [router, pathname]);

  const { data, isLoading } = useAuditLogs(filters);
  const { views, save, remove } = useSavedViews('audit-logs');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [showSaveView, setShowSaveView] = useState(false);
  const [viewName, setViewName] = useState('');

  const logs = data?.data || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;
  const hasFilters = !!(filters.entity_type || filters.action || filters.user_id);

  const handleExport = useCallback(() => {
    if (!logs.length) return;
    exportToCSV('audit_logs',
      ['ID', 'Timestamp', 'User', 'Action', 'Entity Type', 'Entity ID', 'Old Values', 'New Values', 'IP'],
      logs.map((l) => [l.id, l.created_at, l.user?.name || 'System', l.action, l.entity_type, l.entity_id,
        l.old_values ? JSON.stringify(l.old_values) : '', l.new_values ? JSON.stringify(l.new_values) : '', l.ip_address || '']));
  }, [logs]);

  const handleSaveView = () => {
    if (!viewName.trim()) return;
    save(viewName.trim(), { entity_type: filters.entity_type, action: filters.action, user_id: filters.user_id });
    setViewName(''); setShowSaveView(false);
  };

  const applyView = (v: typeof views[0]) => {
    const params = new URLSearchParams();
    params.set('page', '1');
    if (v.filters.entity_type) params.set('entity_type', v.filters.entity_type);
    if (v.filters.action) params.set('action', v.filters.action);
    if (v.filters.user_id) params.set('user_id', String(v.filters.user_id));
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/admin" className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50"><ArrowLeft size={18} className="text-gray-500" /></Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center shadow-lg shadow-slate-300"><Shield className="text-white" size={22} /></div>
              Audit Logs
            </h1>
            <p className="text-sm text-gray-400 mt-1 ml-[52px]">{total.toLocaleString()} records • Page {filters.page} of {totalPages}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} disabled={!logs.length} className="flex items-center gap-1.5 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40"><Download size={15} /> CSV</button>
          <button onClick={() => setShowSaveView(!showSaveView)} className="flex items-center gap-1.5 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50"><BookmarkPlus size={15} /> Save View</button>
        </div>
      </div>

      {/* Save View Input */}
      {showSaveView && (
        <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3 shadow-sm">
          <Bookmark size={16} className="text-slate-500 shrink-0" />
          <input type="text" value={viewName} onChange={(e) => setViewName(e.target.value)} placeholder="View name (e.g. 'Inventory Changes')" className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:border-slate-400" onKeyDown={(e) => e.key === 'Enter' && handleSaveView()} />
          <button onClick={handleSaveView} disabled={!viewName.trim()} className="px-4 py-2 bg-slate-700 text-white rounded-lg text-sm font-semibold disabled:opacity-40">Save</button>
          <button onClick={() => setShowSaveView(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={16} className="text-gray-400" /></button>
        </div>
      )}

      {/* Saved Views */}
      {views.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <Bookmark size={14} className="text-gray-400 shrink-0" />
          {views.map((v) => (
            <button key={v.id} onClick={() => applyView(v)} className="group flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:border-slate-300 hover:bg-slate-50 transition-all">
              {v.name}
              <span onClick={(e) => { e.stopPropagation(); remove(v.id); }} className="opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"><X size={12} className="text-gray-400 hover:text-red-500" /></span>
            </button>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
          <select value={filters.entity_type || ''} onChange={(e) => setFilter('entity_type', e.target.value)} className="pl-8 pr-8 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-slate-300 appearance-none">
            <option value="">All Entities</option>
            {ENTITY_TYPES.map((t) => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
          </select>
        </div>
        <select value={filters.action || ''} onChange={(e) => setFilter('action', e.target.value)} className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-slate-300 appearance-none">
          <option value="">All Actions</option>
          {ACTIONS.map((a) => <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>)}
        </select>
        {hasFilters && <button onClick={clearAll} className="flex items-center gap-1 px-3 py-2.5 text-xs text-red-500 font-semibold hover:bg-red-50 rounded-xl"><X size={14} /> Clear</button>}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <th className="w-8 px-3 py-3"></th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Timestamp</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">User</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Action</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Entity</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">IP</th>
            <th className="w-10 px-3 py-3"></th>
          </tr></thead>
          <tbody>
            {isLoading ? Array.from({ length: 10 }).map((_, i) => (
              <tr key={i} className="border-b border-gray-50 animate-pulse">
                <td className="px-3 py-4"></td>
                {Array.from({ length: 5 }).map((_, j) => <td key={j} className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-20" /></td>)}
                <td className="px-3 py-4"></td>
              </tr>
            )) : logs.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-16">
                <Shield className="mx-auto text-gray-300 mb-3" size={28} />
                <p className="text-sm font-semibold text-gray-500">No audit logs found</p>
                <p className="text-xs text-gray-400 mt-1">Adjust filters or wait for system activity</p>
              </td></tr>
            ) : logs.map((log) => (
              <tbody key={log.id}>
                <tr onClick={() => setExpandedId(expandedId === log.id ? null : log.id)} className="border-b border-gray-50 hover:bg-slate-50/40 transition-colors cursor-pointer">
                  <td className="px-3 py-3.5 text-center"><ChevronDown size={14} className={`text-gray-400 transition-transform duration-200 ${expandedId === log.id ? 'rotate-180' : ''}`} /></td>
                  <td className="px-5 py-3.5"><div className="flex items-center gap-2"><Clock size={12} className="text-gray-400" /><span className="text-xs text-gray-600">{new Date(log.created_at).toLocaleString()}</span></div></td>
                  <td className="px-5 py-3.5"><div className="flex items-center gap-2"><User size={12} className="text-gray-400" /><span className="text-sm text-gray-700">{log.user?.name || 'System'}</span></div></td>
                  <td className="px-5 py-3.5"><span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${actionColor(log.action)}`}>{log.action}</span></td>
                  <td className="px-5 py-3.5"><span className="text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded-lg font-mono">{log.entity_type}</span><span className="text-xs text-gray-400 ml-1">#{log.entity_id}</span></td>
                  <td className="px-5 py-3.5"><span className="text-xs text-gray-400 font-mono">{log.ip_address || '—'}</span></td>
                  <td className="px-3 py-3.5">
                    <Link href={`/dashboard/admin/audit-logs/entity/${log.entity_type}/${log.entity_id}`} onClick={(e) => e.stopPropagation()} className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors inline-flex" title="Entity history"><History size={14} /></Link>
                  </td>
                </tr>
                {expandedId === log.id && (
                  <tr>
                    <td colSpan={7} className="px-8 py-5 bg-slate-50/60 border-b border-gray-100">
                      <div className="grid grid-cols-2 gap-6 max-w-3xl">
                        <div>
                          <p className="text-xs font-bold text-gray-500 uppercase mb-2 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-red-400"></span> Before
                          </p>
                          {log.old_values ? <pre className="text-xs text-red-600 bg-red-50 p-3 rounded-xl overflow-x-auto max-h-48 border border-red-100">{JSON.stringify(log.old_values, null, 2)}</pre> : <span className="text-xs text-gray-300 italic">No previous values</span>}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-500 uppercase mb-2 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400"></span> After
                          </p>
                          {log.new_values ? <pre className="text-xs text-emerald-600 bg-emerald-50 p-3 rounded-xl overflow-x-auto max-h-48 border border-emerald-100">{JSON.stringify(log.new_values, null, 2)}</pre> : <span className="text-xs text-gray-300 italic">No new values</span>}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
            <span className="text-xs text-gray-400">Showing {((filters.page || 1) - 1) * (filters.limit || 20) + 1}–{Math.min((filters.page || 1) * (filters.limit || 20), total)} of {total.toLocaleString()}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setFilter('page', 1)} disabled={(filters.page || 1) <= 1} className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg disabled:opacity-30">First</button>
              <button onClick={() => setFilter('page', Math.max(1, (filters.page || 1) - 1))} disabled={(filters.page || 1) <= 1} className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={16} /></button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const start = Math.max(1, Math.min((filters.page || 1) - 2, totalPages - 4));
                const pg = start + i;
                return pg <= totalPages ? (
                  <button key={pg} onClick={() => setFilter('page', pg)}
                    className={`w-8 h-8 rounded-lg text-xs font-semibold ${pg === (filters.page || 1) ? 'bg-slate-700 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>{pg}</button>
                ) : null;
              })}
              <button onClick={() => setFilter('page', Math.min(totalPages, (filters.page || 1) + 1))} disabled={(filters.page || 1) >= totalPages} className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={16} /></button>
              <button onClick={() => setFilter('page', totalPages)} disabled={(filters.page || 1) >= totalPages} className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg disabled:opacity-30">Last</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AuditLogsPage() {
  return <Suspense fallback={<div className="flex items-center justify-center py-32"><div className="w-8 h-8 border-4 border-slate-200 border-t-slate-600 rounded-full animate-spin" /></div>}><AuditLogsInner /></Suspense>;
}

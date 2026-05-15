/**
 * Entity History — Timeline view for a single entity's audit trail
 */
'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useEntityHistory } from '@/modules/system/hooks/useAuditLogs';
import { exportToCSV } from '@/modules/system/utils/exportUtils';
import {
  ArrowLeft, Shield, Clock, User, Download, Loader2,
  GitCommitHorizontal,
} from 'lucide-react';

function actionColor(a: string) {
  if (a.includes('CREATE') || a.includes('RESTOCK')) return 'bg-emerald-500';
  if (a.includes('DELETE') || a.includes('CANCEL')) return 'bg-red-500';
  if (a.includes('ALERT') || a.includes('LOW')) return 'bg-amber-500';
  if (a.includes('UPDATE') || a.includes('STATUS')) return 'bg-blue-500';
  return 'bg-gray-400';
}

function actionBadge(a: string) {
  if (a.includes('CREATE') || a.includes('RESTOCK')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (a.includes('DELETE') || a.includes('CANCEL')) return 'bg-red-50 text-red-600 border-red-200';
  if (a.includes('ALERT') || a.includes('LOW')) return 'bg-amber-50 text-amber-700 border-amber-200';
  if (a.includes('UPDATE') || a.includes('STATUS')) return 'bg-blue-50 text-blue-700 border-blue-200';
  return 'bg-gray-50 text-gray-600 border-gray-200';
}

export default function EntityHistoryPage() {
  const { entityType, entityId } = useParams<{ entityType: string; entityId: string }>();
  const { data: logs, isLoading } = useEntityHistory(entityType, Number(entityId));

  const handleExport = () => {
    if (!logs?.length) return;
    exportToCSV(`${entityType}_${entityId}_history`,
      ['Timestamp', 'User', 'Action', 'Old Values', 'New Values', 'IP'],
      logs.map((l) => [l.created_at, l.user?.name || 'System', l.action,
        l.old_values ? JSON.stringify(l.old_values) : '', l.new_values ? JSON.stringify(l.new_values) : '', l.ip_address || '']));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/admin/audit-logs" className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50"><ArrowLeft size={18} className="text-gray-500" /></Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center shadow-lg shadow-slate-300"><Shield className="text-white" size={22} /></div>
              Entity History
            </h1>
            <p className="text-sm text-gray-400 mt-1 ml-[52px]">
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-lg font-mono">{entityType}</span>
              <span className="text-xs text-gray-400 ml-1">#{entityId}</span>
              <span className="text-xs text-gray-400 ml-2">• {logs?.length || 0} changes</span>
            </p>
          </div>
        </div>
        <button onClick={handleExport} disabled={!logs?.length} className="flex items-center gap-1.5 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40">
          <Download size={15} /> Export
        </button>
      </div>

      {/* Timeline */}
      {isLoading ? (
        <div className="flex items-center justify-center py-32"><Loader2 className="animate-spin text-gray-400" size={24} /></div>
      ) : !logs || logs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center shadow-sm">
          <Shield className="mx-auto text-gray-300 mb-4" size={36} />
          <p className="text-sm font-bold text-gray-500">No history found</p>
          <p className="text-xs text-gray-400 mt-1">No audit entries for this entity</p>
        </div>
      ) : (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-[23px] top-6 bottom-6 w-0.5 bg-gradient-to-b from-slate-300 via-slate-200 to-transparent" />

          <div className="space-y-0">
            {logs.map((log, idx) => (
              <div key={log.id} className="relative flex gap-5 group">
                {/* Timeline dot */}
                <div className="relative z-10 shrink-0 pt-6">
                  <div className={`w-[14px] h-[14px] rounded-full ${actionColor(log.action)} ring-4 ring-white shadow-sm`} />
                </div>

                {/* Content card */}
                <div className="flex-1 pb-6">
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                    {/* Card header */}
                    <div className="px-5 py-3.5 border-b border-gray-50 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${actionBadge(log.action)}`}>{log.action}</span>
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <User size={11} className="text-gray-400" />
                          <span>{log.user?.name || 'System'}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-400">
                        <Clock size={11} />
                        <span>{new Date(log.created_at).toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Changes */}
                    {(log.old_values || log.new_values) && (
                      <div className="px-5 py-4">
                        <div className="grid grid-cols-2 gap-4">
                          {log.old_values && (
                            <div>
                              <p className="text-[10px] font-bold text-gray-400 uppercase mb-1.5 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-red-400"></span> Before</p>
                              <div className="space-y-1">
                                {Object.entries(log.old_values).map(([k, v]) => (
                                  <div key={k} className="flex items-baseline gap-2 text-xs">
                                    <span className="font-mono text-gray-400 w-24 shrink-0 truncate">{k}:</span>
                                    <span className="text-red-500 line-through truncate">{typeof v === 'object' ? JSON.stringify(v) : String(v)}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          {log.new_values && (
                            <div>
                              <p className="text-[10px] font-bold text-gray-400 uppercase mb-1.5 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> After</p>
                              <div className="space-y-1">
                                {Object.entries(log.new_values).map(([k, v]) => (
                                  <div key={k} className="flex items-baseline gap-2 text-xs">
                                    <span className="font-mono text-gray-400 w-24 shrink-0 truncate">{k}:</span>
                                    <span className="text-emerald-600 font-semibold truncate">{typeof v === 'object' ? JSON.stringify(v) : String(v)}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {log.ip_address && (
                      <div className="px-5 py-2 border-t border-gray-50 bg-gray-50/50">
                        <span className="text-[10px] text-gray-400 font-mono">IP: {log.ip_address}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

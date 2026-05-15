/**
 * Saved Views Page — Manage filter presets across modules
 */
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bookmark, ArrowLeft, Trash2, Star, StarOff, ExternalLink, Clock } from 'lucide-react';
import type { SavedView } from '@/modules/system/hooks/useSavedViews';

const STORAGE_KEY = 'minmart_saved_views';

function loadAll(): SavedView[] {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}

function persist(views: SavedView[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(views));
}

const MODULE_LINKS: Record<string, string> = {
  'audit-logs': '/dashboard/admin/audit-logs',
  'inventory': '/dashboard/admin/inventory',
  'procurement': '/dashboard/admin/procurement',
  'purchase-orders': '/dashboard/admin/procurement/purchase-orders',
};

const MODULE_COLORS: Record<string, string> = {
  'audit-logs': 'from-slate-600 to-slate-700',
  'inventory': 'from-blue-500 to-blue-600',
  'procurement': 'from-teal-500 to-teal-600',
  'purchase-orders': 'from-indigo-500 to-indigo-600',
};

export default function SavedViewsPage() {
  const [views, setViews] = useState<SavedView[]>([]);
  useEffect(() => { setViews(loadAll()); }, []);

  const remove = (id: string) => {
    const updated = views.filter((v) => v.id !== id);
    persist(updated);
    setViews(updated);
  };

  const toggleDefault = (id: string) => {
    const updated = views.map((v) => ({ ...v, is_default: v.id === id ? !v.is_default : v.is_default }));
    persist(updated);
    setViews(updated);
  };

  const grouped = views.reduce((acc, v) => {
    acc[v.module] = acc[v.module] || [];
    acc[v.module].push(v);
    return acc;
  }, {} as Record<string, SavedView[]>);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/admin" className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50"><ArrowLeft size={18} className="text-gray-500" /></Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-200"><Bookmark className="text-white" size={22} /></div>
            Saved Views
          </h1>
          <p className="text-sm text-gray-400 mt-1 ml-[52px]">{views.length} saved filter presets</p>
        </div>
      </div>

      {views.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-16 text-center">
          <Bookmark className="mx-auto text-gray-300 mb-4" size={36} />
          <h4 className="text-sm font-bold text-gray-700">No saved views</h4>
          <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">Save filter presets from Audit Logs, Inventory, or Procurement pages to quickly apply them later</p>
        </div>
      ) : (
        Object.entries(grouped).map(([module, moduleViews]) => (
          <div key={module}>
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full bg-gradient-to-br ${MODULE_COLORS[module] || 'from-gray-400 to-gray-500'}`} />
              {module.replace(/-/g, ' ')}
            </h3>
            <div className="space-y-2">
              {moduleViews.map((v) => (
                <div key={v.id} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow group">
                  <div className="flex items-center gap-3 min-w-0">
                    <Bookmark size={16} className={`shrink-0 ${v.is_default ? 'text-amber-500 fill-amber-500' : 'text-gray-300'}`} />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-800 truncate">{v.name}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-[11px] text-gray-400 flex items-center gap-1"><Clock size={10} /> {new Date(v.created_at).toLocaleDateString()}</span>
                        <span className="text-[11px] text-gray-400">{Object.keys(v.filters).filter((k) => v.filters[k]).length} filters</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => toggleDefault(v.id)} className="p-2 rounded-lg hover:bg-amber-50 text-gray-400 hover:text-amber-600 transition-colors" title="Set as default">
                      {v.is_default ? <Star size={15} className="fill-amber-500 text-amber-500" /> : <StarOff size={15} />}
                    </button>
                    {MODULE_LINKS[module] && (
                      <Link href={MODULE_LINKS[module]} className="p-2 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors" title="Open module"><ExternalLink size={15} /></Link>
                    )}
                    <button onClick={() => remove(v.id)} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors" title="Delete"><Trash2 size={15} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

/**
 * Settings Page — Frontend-only application settings
 */
'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { showToast } from '@/lib/utils/toast';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    storeName: 'MinMart',
    storeEmail: 'admin@minmart.com',
    storePhone: '+880 1718100580',
    currency: 'BDT',
    timezone: 'Asia/Dhaka',
    orderPrefix: 'MM',
    lowStockThreshold: '10',
    enableNotifications: true,
    enableEmailAlerts: true,
    maintenanceMode: false,
  });

  const handleSave = () => {
    showToast.success('Settings saved (local only — no backend endpoint)');
  };

  const inputCls = "w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition";

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Application configuration"
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard/super-admin' }, { label: 'Settings' }]} />

      <div className="max-w-2xl space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Store Information</h3>
          <div className="space-y-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Store Name</label>
              <input value={settings.storeName} onChange={e => setSettings(s => ({...s, storeName: e.target.value}))} className={inputCls} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input value={settings.storeEmail} onChange={e => setSettings(s => ({...s, storeEmail: e.target.value}))} className={inputCls} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input value={settings.storePhone} onChange={e => setSettings(s => ({...s, storePhone: e.target.value}))} className={inputCls} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                <select value={settings.currency} onChange={e => setSettings(s => ({...s, currency: e.target.value}))} className={inputCls}>
                  <option value="BDT">BDT</option><option value="USD">USD</option></select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Timezone</label>
                <select value={settings.timezone} onChange={e => setSettings(s => ({...s, timezone: e.target.value}))} className={inputCls}>
                  <option value="Asia/Dhaka">Asia/Dhaka</option><option value="UTC">UTC</option></select></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Preferences</h3>
          <div className="space-y-3">
            <label className="flex items-center justify-between cursor-pointer py-2">
              <div><p className="text-sm font-medium text-gray-700">Push Notifications</p></div>
              <input type="checkbox" checked={settings.enableNotifications}
                onChange={() => setSettings(s => ({...s, enableNotifications: !s.enableNotifications}))}
                className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
            </label>
            <label className="flex items-center justify-between cursor-pointer py-2">
              <div><p className="text-sm font-medium text-gray-700">Email Alerts</p></div>
              <input type="checkbox" checked={settings.enableEmailAlerts}
                onChange={() => setSettings(s => ({...s, enableEmailAlerts: !s.enableEmailAlerts}))}
                className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
            </label>
            <label className="flex items-center justify-between cursor-pointer py-2">
              <div><p className="text-sm font-medium text-gray-700">Maintenance Mode</p>
                <p className="text-xs text-gray-500">Take store offline</p></div>
              <input type="checkbox" checked={settings.maintenanceMode}
                onChange={() => setSettings(s => ({...s, maintenanceMode: !s.maintenanceMode}))}
                className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
            </label>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-2">Storage Providers</h3>
          <p className="text-sm text-gray-500 mb-4">Manage cloud storage providers (S3, MinIO, R2) and image migration status.</p>
          <a href="/dashboard/super-admin/settings/storage" className="inline-block px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-200 transition-colors">
            Configure Storage
          </a>
        </div>

        <button onClick={handleSave}
          className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
          Save Settings
        </button>
      </div>
    </div>
  );
}

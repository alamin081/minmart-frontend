/**
 * Storage Provider Management — Super Admin Settings
 * ============================================================
 * Manage storage backends (Database, MinIO, S3, R2, Spaces).
 * Test connectivity, activate providers, view migration status.
 */
'use client';

import { useState, Fragment } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import {
  useStorageProviders,
  useMigrationStatus,
  useCreateProvider,
  useTestProvider,
  useActivateProvider,
  useDeleteProvider,
} from '@/modules/system/hooks/useStorageConfig';
import type { StorageProvider, CreateStorageProviderRequest } from '@/lib/api/storage.api';

// ─── Provider Type Config ───────────────────────────────────
const PROVIDER_OPTIONS = [
  { value: 'DATABASE', label: 'Database (Built-in)', needsCredentials: false },
  { value: 'MINIO', label: 'MinIO', needsCredentials: true },
  { value: 'R2', label: 'Cloudflare R2', needsCredentials: true },
  { value: 'S3', label: 'AWS S3', needsCredentials: true },
  { value: 'SPACES', label: 'DigitalOcean Spaces', needsCredentials: true },
] as const;

// ─── Styles ─────────────────────────────────────────────────
const inputCls = "w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition";
const btnPrimary = "px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
const btnDanger = "px-3 py-1.5 bg-red-50 text-red-600 text-sm font-medium rounded-lg border border-red-200 hover:bg-red-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
const btnOutline = "px-3 py-1.5 bg-white text-gray-700 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
const badge = (active: boolean, color: string) =>
  `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
    active
      ? color === 'green' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
      : 'bg-gray-100 text-gray-600'
  }`;

export default function StorageSettingsPage() {
  const { data: providers = [], isLoading, error } = useStorageProviders();
  const { data: migrationData, isLoading: migLoading } = useMigrationStatus();
  const createMutation = useCreateProvider();
  const testMutation = useTestProvider();
  const activateMutation = useActivateProvider();
  const deleteMutation = useDeleteProvider();

  const [showAddForm, setShowAddForm] = useState(false);
  const [confirmActivateId, setConfirmActivateId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [testingId, setTestingId] = useState<number | null>(null);

  // ─── Add Form State ─────────────────────────────────────────
  const [formData, setFormData] = useState<CreateStorageProviderRequest>({
    provider: 'DATABASE',
    endpoint: '',
    region: '',
    bucket: '',
    access_key: '',
    secret_key: '',
    force_path_style: false,
  });

  const selectedOption = PROVIDER_OPTIONS.find(p => p.value === formData.provider);
  const needsCreds = selectedOption?.needsCredentials ?? false;

  const resetForm = () => {
    setFormData({
      provider: 'DATABASE', endpoint: '', region: '', bucket: '',
      access_key: '', secret_key: '', force_path_style: false,
    });
    setShowAddForm(false);
  };

  const handleCreate = () => {
    const payload: CreateStorageProviderRequest = { provider: formData.provider };
    if (needsCreds) {
      payload.endpoint = formData.endpoint;
      payload.region = formData.region;
      payload.bucket = formData.bucket;
      payload.access_key = formData.access_key;
      payload.secret_key = formData.secret_key;
      payload.force_path_style = formData.force_path_style;
    }
    createMutation.mutate(payload, { onSuccess: () => resetForm() });
  };

  const handleTest = (id: number) => {
    setTestingId(id);
    testMutation.mutate(id, { onSettled: () => setTestingId(null) });
  };

  const handleActivate = (id: number) => {
    activateMutation.mutate(id, { onSettled: () => setConfirmActivateId(null) });
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id, { onSettled: () => setConfirmDeleteId(null) });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Storage Providers"
        description="Manage where uploaded images and files are stored"
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard/super-admin' },
          { label: 'Settings', href: '/dashboard/super-admin/settings' },
          { label: 'Storage' },
        ]}
        actions={
          !showAddForm ? (
            <button id="add-provider-btn" onClick={() => setShowAddForm(true)} className={btnPrimary}>
              + Add Provider
            </button>
          ) : undefined
        }
      />

      {/* ─── Add Provider Form ─────────────────────────────────── */}
      {showAddForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6" id="add-provider-form">
          <h3 className="text-lg font-semibold mb-4">Add Storage Provider</h3>
          <div className="space-y-4 max-w-xl">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Provider Type</label>
              <select
                id="provider-type-select"
                value={formData.provider}
                onChange={e => {
                  const p = e.target.value;
                  setFormData(s => ({ ...s, provider: p, force_path_style: p === 'MINIO' }));
                }}
                className={inputCls}
              >
                {PROVIDER_OPTIONS.map(p => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>

            {needsCreds && (
              <Fragment>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Endpoint URL</label>
                  <input
                    id="endpoint-input"
                    value={formData.endpoint || ''}
                    onChange={e => setFormData(s => ({ ...s, endpoint: e.target.value }))}
                    placeholder="https://s3.amazonaws.com or http://localhost:9000"
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Region</label>
                    <input
                      id="region-input"
                      value={formData.region || ''}
                      onChange={e => setFormData(s => ({ ...s, region: e.target.value }))}
                      placeholder="us-east-1"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bucket</label>
                    <input
                      id="bucket-input"
                      value={formData.bucket || ''}
                      onChange={e => setFormData(s => ({ ...s, bucket: e.target.value }))}
                      placeholder="minmart-assets"
                      className={inputCls}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Access Key</label>
                    <input
                      id="access-key-input"
                      type="password"
                      value={formData.access_key || ''}
                      onChange={e => setFormData(s => ({ ...s, access_key: e.target.value }))}
                      placeholder="••••••••"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Secret Key</label>
                    <input
                      id="secret-key-input"
                      type="password"
                      value={formData.secret_key || ''}
                      onChange={e => setFormData(s => ({ ...s, secret_key: e.target.value }))}
                      placeholder="••••••••"
                      className={inputCls}
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    id="path-style-checkbox"
                    type="checkbox"
                    checked={formData.force_path_style ?? true}
                    onChange={e => setFormData(s => ({ ...s, force_path_style: e.target.checked }))}
                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">Force path-style addressing (required for MinIO)</span>
                </label>
              </Fragment>
            )}

            <div className="flex gap-3 pt-2">
              <button
                id="save-provider-btn"
                onClick={handleCreate}
                disabled={createMutation.isPending}
                className={btnPrimary}
              >
                {createMutation.isPending ? 'Saving...' : 'Save Provider'}
              </button>
              <button onClick={resetForm} className={btnOutline}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Provider Table ────────────────────────────────────── */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Configured Providers</h3>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading providers...</div>
        ) : error ? (
          <div className="p-8 text-center text-red-500">Failed to load providers</div>
        ) : providers.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No providers configured</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm" id="providers-table">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Provider</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Endpoint / Bucket</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Credentials</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Status</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Created</th>
                  <th className="px-6 py-3 text-right font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {providers.map((p: StorageProvider) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors" id={`provider-row-${p.id}`}>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {p.provider}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {p.provider === 'DATABASE' ? (
                        <span className="text-gray-400 italic">Built-in</span>
                      ) : (
                        <div>
                          <div className="truncate max-w-[200px]" title={p.endpoint || ''}>{p.endpoint || '—'}</div>
                          {p.bucket && <div className="text-xs text-gray-400">{p.bucket}</div>}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-500 font-mono text-xs">
                      {p.access_key || '—'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <span className={badge(p.is_active, 'green')}>
                          {p.is_active ? '● Active' : '○ Inactive'}
                        </span>
                        <span className={badge(p.is_verified, 'blue')}>
                          {p.is_verified ? '✓ Verified' : '✗ Unverified'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(p.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          id={`test-btn-${p.id}`}
                          onClick={() => handleTest(p.id)}
                          disabled={testingId === p.id}
                          className={btnOutline}
                        >
                          {testingId === p.id ? (
                            <span className="flex items-center gap-1">
                              <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                                <path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" fill="currentColor" className="opacity-75" />
                              </svg>
                              Testing...
                            </span>
                          ) : 'Test'}
                        </button>
                        <div className="relative group">
                          <button
                            id={`activate-btn-${p.id}`}
                            onClick={() => setConfirmActivateId(p.id)}
                            disabled={p.is_active || !p.is_verified}
                            className={btnOutline}
                          >
                            Activate
                          </button>
                          {!p.is_verified && !p.is_active && (
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                              Run &quot;Test&quot; first to verify connectivity
                              <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-800" />
                            </div>
                          )}
                        </div>
                        <button
                          id={`delete-btn-${p.id}`}
                          onClick={() => setConfirmDeleteId(p.id)}
                          disabled={p.is_active}
                          className={btnDanger}
                          title={p.is_active ? 'Cannot delete the active provider' : 'Delete provider'}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ─── Migration Status ──────────────────────────────────── */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold mb-4">Migration Status</h3>
        <p className="text-sm text-gray-500 mb-4">
          Historical migration counts — tracks how many image records have been migrated from legacy bytea columns to the StorageService architecture.
        </p>
        {migLoading ? (
          <div className="text-gray-500 text-sm">Loading...</div>
        ) : !migrationData ? (
          <div className="text-gray-500 text-sm">No migration data available</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm" id="migration-table">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-2 text-left font-medium text-gray-500">Table</th>
                  <th className="px-4 py-2 text-right font-medium text-gray-500">Total</th>
                  <th className="px-4 py-2 text-right font-medium text-gray-500">Migrated</th>
                  <th className="px-4 py-2 text-right font-medium text-gray-500">Remaining</th>
                  <th className="px-4 py-2 text-right font-medium text-gray-500">Failed</th>
                  <th className="px-4 py-2 text-left font-medium text-gray-500">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {Object.entries(migrationData).map(([table, stats]) => {
                  const pct = stats.total > 0 ? Math.round((stats.migrated / stats.total) * 100) : 100;
                  return (
                    <tr key={table} className="hover:bg-gray-50">
                      <td className="px-4 py-2 font-mono text-gray-700">{table}</td>
                      <td className="px-4 py-2 text-right text-gray-900">{stats.total}</td>
                      <td className="px-4 py-2 text-right text-green-600 font-medium">{stats.migrated}</td>
                      <td className="px-4 py-2 text-right text-orange-600 font-medium">{stats.remaining}</td>
                      <td className="px-4 py-2 text-right text-red-600 font-medium">{stats.failed}</td>
                      <td className="px-4 py-2">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${pct === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-500 w-10 text-right">{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ─── Activate Confirmation Dialog ──────────────────────── */}
      {confirmActivateId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" id="activate-dialog">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirm Activation</h3>
            <p className="text-sm text-gray-600 mb-1">
              This will affect <strong>all new uploads site-wide</strong>. Existing files remain in their current storage backend.
            </p>
            <p className="text-sm text-amber-600 mb-4">
              ⚠ Make sure the connectivity test passed before activating.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setConfirmActivateId(null)} className={btnOutline}>Cancel</button>
              <button
                id="confirm-activate-btn"
                onClick={() => handleActivate(confirmActivateId)}
                disabled={activateMutation.isPending}
                className={btnPrimary}
              >
                {activateMutation.isPending ? 'Activating...' : 'Yes, Activate'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Delete Confirmation Dialog ────────────────────────── */}
      {confirmDeleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" id="delete-dialog">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Provider?</h3>
            <p className="text-sm text-gray-600 mb-4">
              This will permanently remove this storage configuration. Files already stored in this backend will NOT be affected.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setConfirmDeleteId(null)} className={btnOutline}>Cancel</button>
              <button
                id="confirm-delete-btn"
                onClick={() => handleDelete(confirmDeleteId)}
                disabled={deleteMutation.isPending}
                className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Profile Page — View and update own profile
 */
'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { userApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import type { User } from '@/types/user.types';

export default function ProfilePage() {
  const { user: authUser } = useAuthStore();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ full_name: '', email: '', address: '', gender: '' });

  useEffect(() => {
    userApi.getProfile().then((p) => {
      setProfile(p);
      setForm({ full_name: p.full_name || '', email: p.email || '', address: p.address || '', gender: p.gender || '' });
    }).catch((e) => showToast.error(getApiErrorMessage(e)))
    .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await userApi.updateProfile({
        full_name: form.full_name.trim() || undefined,
        email: form.email.trim() || undefined,
        address: form.address.trim() || undefined,
        gender: form.gender.trim() || undefined,
      });
      setProfile(updated);
      showToast.success('Profile updated');
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setSaving(false); }
  };

  const inputCls = "w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition";

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>;

  return (
    <div className="space-y-6">
      <PageHeader title="My Profile" description="View and update your profile information"
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard/super-admin' }, { label: 'Profile' }]} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 mx-auto flex items-center justify-center text-3xl text-white font-bold">
            {(profile?.full_name || '?')[0]?.toUpperCase()}
          </div>
          <h3 className="text-lg font-semibold mt-4">{profile?.full_name || 'No name'}</h3>
          <p className="text-sm text-gray-500">{profile?.phone}</p>
          <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
            {profile?.role?.replace(/_/g, ' ')}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-200 text-left space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Status</span><span className="font-medium text-green-600">{profile?.status}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Joined</span><span>{profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : '—'}</span></div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Edit Profile</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input value={form.full_name} onChange={(e) => setForm(f => ({ ...f, full_name: e.target.value }))} className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <textarea value={form.address} onChange={(e) => setForm(f => ({ ...f, address: e.target.value }))} className={`${inputCls} h-20 resize-none`} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
              <select value={form.gender} onChange={(e) => setForm(f => ({ ...f, gender: e.target.value }))} className={inputCls}>
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <button type="submit" disabled={saving}
              className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
              {saving ? 'Saving...' : 'Update Profile'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

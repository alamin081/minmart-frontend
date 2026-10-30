'use client';

import { useAuthStore } from '@/stores/auth.store';
import { SignOutEverywhere } from '@/components/auth/SignOutEverywhere';

export default function ProfilePage() {
  const { user } = useAuthStore();

  return (
    <>
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">Profile Information</h2>
      <div className="space-y-4">
        <div>
          <label className="text-sm text-gray-500">Full Name</label>
          <p className="text-gray-800 font-medium">{user?.full_name || '—'}</p>
        </div>
        <div>
          <label className="text-sm text-gray-500">Phone</label>
          <p className="text-gray-800 font-medium">{user?.phone || '—'}</p>
        </div>
        <div>
          <label className="text-sm text-gray-500">Email</label>
          <p className="text-gray-800 font-medium">{user?.email || '—'}</p>
        </div>
        <div>
          <label className="text-sm text-gray-500">Role</label>
          <p className="text-gray-800 font-medium">{user?.role || '—'}</p>
        </div>
      </div>
    </div>
    <SignOutEverywhere />
    </>
  );
}

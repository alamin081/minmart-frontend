/**
 * Notifications — List, mark read, mark all read
 */
'use client';

import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Pagination } from '@/components/shared/Pagination';
import { notificationApi } from '@/lib/api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import type { Notification } from '@/types/global.types';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [unreadCount, setUnreadCount] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [res, count] = await Promise.all([
        notificationApi.getAll({ page, limit: 20 }),
        notificationApi.getUnreadCount(),
      ]);
      setNotifications(Array.isArray(res.data) ? res.data : []);
      setTotalPages(res.meta?.totalPages || 1);
      setUnreadCount(typeof count === 'number' ? count : 0);
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const handleMarkRead = async (id: number) => {
    try {
      await notificationApi.markRead(id);
      load();
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllRead();
      showToast.success('All notifications marked as read');
      load();
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
  };

  const typeIcons: Record<string, string> = { order: '📦', payment: '💳', delivery: '🚚', system: '🔔' };

  return (
    <div className="space-y-6">
      <PageHeader title="Notifications" description={`${unreadCount} unread notifications`}
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard/super-admin' }, { label: 'Notifications' }]}
        actions={unreadCount > 0 ? (
          <button onClick={handleMarkAllRead}
            className="px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
            Mark All Read
          </button>
        ) : undefined} />

      {loading ? (
        <div className="flex justify-center py-12"><div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>
      ) : notifications.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border p-12 text-center text-gray-500">No notifications</div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div key={n.id}
              className={`bg-white rounded-xl shadow-sm border p-4 flex items-start gap-4 transition-colors ${!n.is_read ? 'border-blue-200 bg-blue-50/30' : 'border-gray-200'}`}>
              <span className="text-2xl">{typeIcons[n.type] || '🔔'}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold text-gray-800">{n.title}</h4>
                  {!n.is_read && <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" />}
                </div>
                <p className="text-sm text-gray-600 mt-0.5">{n.message}</p>
                <p className="text-xs text-gray-400 mt-1">{new Date(n.created_at).toLocaleString()}</p>
              </div>
              {!n.is_read && (
                <button onClick={() => handleMarkRead(n.id)}
                  className="text-xs px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors flex-shrink-0">
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}

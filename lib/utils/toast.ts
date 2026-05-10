/**
 * Toast utility — simple toast notifications using react-hot-toast
 */
'use client';

import toast from 'react-hot-toast';

export const showToast = {
  success: (message: string) => toast.success(message, {
    style: { borderRadius: '10px', background: '#333', color: '#fff' },
  }),
  error: (message: string) => toast.error(message, {
    style: { borderRadius: '10px', background: '#333', color: '#fff' },
  }),
  info: (message: string) => toast(message, {
    icon: 'ℹ️',
    style: { borderRadius: '10px', background: '#333', color: '#fff' },
  }),
};

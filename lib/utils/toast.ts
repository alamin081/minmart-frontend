/**
 * Toast utility — simple toast notifications using react-hot-toast
 */
'use client';

import toast from 'react-hot-toast';

export const showToast = {
  success: (message: string) => toast.success(message, {
    style: { borderRadius: '10px', background: '#333', color: '#fff' },
  }),
  error: (message: string) => {
    const isSessionExpired = typeof message === 'string' && message.toLowerCase().includes('session expired');
    return toast.error(message, {
      style: { borderRadius: '10px', background: '#333', color: '#fff' },
      position: isSessionExpired ? 'top-center' : undefined,
      duration: isSessionExpired ? 3000 : undefined,
    });
  },
  info: (message: string) => toast(message, {
    icon: 'ℹ️',
    style: { borderRadius: '10px', background: '#333', color: '#fff' },
  }),
};

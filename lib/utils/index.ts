/**
 * ============================================================
 * Utility Functions — cn, formatCurrency, etc.
 * ============================================================
 */

import { clsx, type ClassValue } from 'clsx';

/** Merge Tailwind classes safely */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

/** Format price in BDT */
export function formatCurrency(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return `৳${num.toLocaleString('en-BD')}`;
}

/** Format date */
export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-BD', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/** Format datetime */
export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString('en-BD', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Truncate text */
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
}

/** Slugify text */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Product image to base64 data URL */
export function productImageToBase64(imageData: { type: string; data: number[] }): string {
  if (typeof window !== 'undefined') {
    // Client-side
    const uint8Array = new Uint8Array(imageData.data);
    let binary = '';
    uint8Array.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    return `data:image/png;base64,${btoa(binary)}`;
  }
  // Server-side
  return `data:image/png;base64,${Buffer.from(imageData.data).toString('base64')}`;
}

// Error utilities
export { getApiErrorMessage, getApiValidationErrors } from './error';
export type { ParsedApiError } from './error';

// Payload utilities
export { buildProductPayload, validateProductForm, removeUndefined } from './payload';
export type { ProductFormValues, VariantFormValues, ValidationError } from './payload';

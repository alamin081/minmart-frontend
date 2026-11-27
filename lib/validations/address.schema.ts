import { z } from 'zod';
import type { UserAddress } from '@/types/address.types';

/** Mirrors backend @IsMobilePhone('bn-BD'): 01[3-9]XXXXXXXX with optional +88 / 88 prefix. */
export const BD_PHONE_REGEX = /^(?:\+?88)?01[3-9]\d{8}$/;

export function isValidBdPhone(phone: string): boolean {
  return BD_PHONE_REGEX.test(phone.trim());
}

export const checkoutAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name is too long'),
  phone: z
    .string()
    .trim()
    .min(1, 'Contact phone number is required')
    .regex(BD_PHONE_REGEX, 'Enter a valid Bangladeshi phone number (e.g. 017XXXXXXXX)'),
  addressLine: z
    .string()
    .trim()
    .min(5, 'Full delivery address is required (at least 5 characters)')
    .max(300, 'Delivery address is too long'),
  area: z
    .string()
    .trim()
    .min(2, 'Area / Thana is required')
    .max(100, 'Area name is too long'),
  city: z
    .string()
    .trim()
    .min(2, 'City is required')
    .max(100, 'City name is too long'),
  email: z
    .string()
    .trim()
    .refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid email address'),
});

export type CheckoutAddressInput = z.infer<typeof checkoutAddressSchema>;

export const savedAddressSchema = z.object({
  label: z.string().trim().min(1, 'Label is required').max(50, 'Label is too long'),
  full_name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  phone: z
    .string()
    .trim()
    .min(1, 'Phone number is required')
    .regex(BD_PHONE_REGEX, 'Enter a valid Bangladeshi phone number (e.g. 017XXXXXXXX)'),
  address_line1: z
    .string()
    .trim()
    .min(5, 'Full delivery address is required (at least 5 characters)')
    .max(255),
  address_line2: z.string().trim().max(255).optional(),
  area: z.string().trim().min(2, 'Area is required').max(100),
  city: z.string().trim().min(2, 'City is required').max(100),
  postal_code: z.string().trim().max(20).optional(),
  is_default: z.boolean().optional(),
});

export type SavedAddressInput = z.infer<typeof savedAddressSchema>;

export function formatSavedAddressLine(addr: Pick<
  UserAddress,
  'address_line1' | 'address_line2' | 'area' | 'city' | 'postal_code' | 'formatted_address'
>): string {
  const parts: string[] = [];
  const add = (val?: string | null) => {
    const cleaned = val?.trim();
    if (!cleaned) return;
    const lower = cleaned.toLowerCase();
    if (parts.some((p) => p.toLowerCase().includes(lower))) return;
    parts.push(cleaned);
  };
  add(addr.address_line1);
  add(addr.address_line2);
  add(addr.area);
  add(addr.city);
  add(addr.postal_code);
  if (parts.length === 0) add(addr.formatted_address);
  return parts.join(', ');
}

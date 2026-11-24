/**
 * CustomerProfileTab — the stored profile fields, read-only.
 *
 * Account status and role are changed from the Super Admin user
 * management screen, not here; this tab reports what is on file.
 */
'use client';

import { StatusBadge } from '@/components/shared/StatusBadge';
import type { Customer } from '../types';

interface CustomerProfileTabProps {
  customer: Customer;
}

const EMPTY = '—';

function formatDhakaDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    timeZone: 'Asia/Dhaka',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-100 py-3 last:border-0 sm:flex-row sm:items-center">
      <dt className="w-48 flex-shrink-0 text-sm text-gray-500">{label}</dt>
      <dd className="text-sm text-gray-900">{children}</dd>
    </div>
  );
}

export function CustomerProfileTab({ customer }: CustomerProfileTabProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <dl>
        <Row label="Customer ID">#{customer.id}</Row>
        <Row label="Full name">{customer.full_name || EMPTY}</Row>
        <Row label="Phone">{customer.phone}</Row>
        <Row label="Email">{customer.email || EMPTY}</Row>
        <Row label="Gender">{customer.gender || EMPTY}</Row>
        <Row label="Address on profile">{customer.address || EMPTY}</Row>
        <Row label="Account status">
          <StatusBadge status={customer.status} />
        </Row>
        <Row label="Joined">{formatDhakaDateTime(customer.created_at)}</Row>
        <Row label="Last updated">{formatDhakaDateTime(customer.updated_at)}</Row>
      </dl>
    </div>
  );
}

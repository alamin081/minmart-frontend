/**
 * CustomerAddressesTab — the customer's saved delivery addresses.
 *
 * Read-only. Loading, failure and "none saved" are three separate
 * states: a failed request must never render as an empty address book,
 * which would read as "this customer has no address" and is a
 * different operational fact.
 */
'use client';

import { Loader2, MapPin } from 'lucide-react';
import { getApiErrorMessage } from '@/lib/utils/error';
import { useCustomerAddresses } from '../hooks';
import type { CustomerAddress } from '../types';

interface CustomerAddressesTabProps {
  customerId: number;
}

/** Joins the parts that are present, skipping blanks. */
function formatLines(address: CustomerAddress): string {
  return [address.address_line1, address.address_line2, address.area, address.city]
    .filter(Boolean)
    .join(', ');
}

export function CustomerAddressesTab({ customerId }: CustomerAddressesTabProps) {
  const { data, isPending, isError, error, refetch } = useCustomerAddresses(customerId);

  if (isPending) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-gray-200 bg-white p-12">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
        <p className="text-sm text-red-600">{getApiErrorMessage(error)}</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-3 text-sm font-semibold text-red-700 underline underline-offset-2 hover:text-red-800"
        >
          Retry
        </button>
      </div>
    );
  }

  const addresses = data ?? [];

  if (addresses.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
        <MapPin className="mx-auto mb-2 h-8 w-8 text-gray-300" />
        <p className="text-sm text-gray-500">This customer has no saved addresses.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {addresses.map((address) => (
        <div
          key={address.id}
          className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-2 flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-900">{address.label}</span>
            {address.is_default && (
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                Default
              </span>
            )}
          </div>

          {(address.full_name || address.phone) && (
            <p className="text-sm text-gray-700">
              {[address.full_name, address.phone].filter(Boolean).join(' · ')}
            </p>
          )}

          <p className="mt-1 text-sm text-gray-600">{formatLines(address)}</p>

          {(address.postal_code || address.division) && (
            <p className="mt-1 text-xs text-gray-500">
              {[address.postal_code, address.division].filter(Boolean).join(', ')}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

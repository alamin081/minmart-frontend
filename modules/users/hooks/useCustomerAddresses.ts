/**
 * useCustomerAddresses — GET /users/:id/addresses
 */
'use client';

import { useQuery } from '@tanstack/react-query';
import { userApi } from '../api';
import { userKeys } from './user.keys';
import type { CustomerAddress } from '../types';

/**
 * A customer's saved delivery addresses, read from the admin-side
 * endpoint. This is not the self-scoped /user-addresses route, which
 * derives the id from the caller's own token.
 */
export function useCustomerAddresses(id: number | null) {
  return useQuery<CustomerAddress[]>({
    queryKey: userKeys.addresses(id ?? 0),
    queryFn: () => userApi.getAddresses(id as number),
    enabled: typeof id === 'number' && Number.isFinite(id) && id > 0,
    staleTime: 60_000,
  });
}

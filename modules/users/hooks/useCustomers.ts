/**
 * useCustomers / useCustomer — React Query reads for the users module.
 */
'use client';

import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { userApi } from '../api';
import { userKeys } from './user.keys';
import type { CustomerFilters, CustomersPage, Customer } from '../types';

/**
 * Paginated customer list for Admin / Super Admin.
 *
 * `placeholderData: keepPreviousData` keeps the previous page on screen
 * while the next one loads, so paging and filtering do not flash the
 * table's loading state on every keystroke of a debounced search.
 *
 * The caller supplies `role` — the Customers screens always pin it to
 * CUSTOMER_ROLE — and it is part of the key, so a list filtered to
 * customers never shares a cache entry with any other listing.
 */
export function useCustomers(filters: CustomerFilters) {
  return useQuery<CustomersPage>({
    queryKey: userKeys.list(filters),
    queryFn: () => userApi.getAll(filters),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

/** A single customer's profile. */
export function useCustomer(id: number | null) {
  return useQuery<Customer>({
    queryKey: userKeys.detail(id ?? 0),
    queryFn: () => userApi.getById(id as number),
    enabled: typeof id === 'number' && Number.isFinite(id) && id > 0,
    staleTime: 30_000,
  });
}

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { addressApi } from '@/lib/api/address.api';
import type { CreateUserAddressRequest, UpdateUserAddressRequest } from '@/types/address.types';

export const ADDRESS_QUERY_KEY = ['addresses'] as const;

export function useAddresses(enabled = true) {
  return useQuery({
    queryKey: ADDRESS_QUERY_KEY,
    queryFn: () => addressApi.getAll(),
    enabled,
  });
}

export function useCreateAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateUserAddressRequest) => addressApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ADDRESS_QUERY_KEY });
    },
  });
}

export function useUpdateAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateUserAddressRequest }) =>
      addressApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ADDRESS_QUERY_KEY });
    },
  });
}

export function useSetDefaultAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => addressApi.setDefault(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ADDRESS_QUERY_KEY });
    },
  });
}

export function useDeleteAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => addressApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ADDRESS_QUERY_KEY });
    },
  });
}

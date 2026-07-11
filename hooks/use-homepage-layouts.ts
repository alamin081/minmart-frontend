import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { homepageLayoutApi } from '@/lib/api/homepageLayout.api';
import type { UpdateLayoutConfigRequest } from '@/types/homepage-layout.types';
import { toast } from 'react-hot-toast';

export const LAYOUT_KEYS = {
  all: ['homepage-layouts'] as const,
  public: () => [...LAYOUT_KEYS.all, 'public'] as const,
  admin: () => [...LAYOUT_KEYS.all, 'admin'] as const,
  detail: (id: number) => [...LAYOUT_KEYS.admin(), id] as const,
};

/** Hook to fetch active public layout configurations */
export function useHomepageLayouts() {
  return useQuery({
    queryKey: LAYOUT_KEYS.public(),
    queryFn: () => homepageLayoutApi.getAllPublic(),
    staleTime: 5 * 60 * 1000, // 5 minutes stale time
  });
}

/** Hook to fetch all configurations for the admin page */
export function useHomepageLayoutsAdmin() {
  return useQuery({
    queryKey: LAYOUT_KEYS.admin(),
    queryFn: () => homepageLayoutApi.getAllAdmin(),
    staleTime: 10 * 1000, // 10 seconds stale time
  });
}

/** Hook to fetch a single layout config for admin panel editing */
export function useHomepageLayoutAdmin(id: number) {
  return useQuery({
    queryKey: LAYOUT_KEYS.detail(id),
    queryFn: () => homepageLayoutApi.getByIdAdmin(id),
    enabled: !!id,
  });
}

/** Hook to update layout config settings */
export function useUpdateHomepageLayout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateLayoutConfigRequest }) =>
      homepageLayoutApi.update(id, data),
    onSuccess: (data) => {
      toast.success(`Layout configuration for "${data.placement_zone}" updated successfully.`);
      // Invalidate both public configs and the details queries
      queryClient.invalidateQueries({ queryKey: LAYOUT_KEYS.all });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to update layout settings.';
      toast.error(Array.isArray(message) ? message[0] : message);
    },
  });
}

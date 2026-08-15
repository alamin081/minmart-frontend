/**
 * Storage Admin API — Provider management & migration status
 */
import apiClient from './client';

export interface StorageProvider {
  id: number;
  provider: string;
  endpoint: string | null;
  region: string | null;
  bucket: string | null;
  access_key: string | null;
  secret_key: string | null;
  force_path_style: boolean;
  is_active: boolean;
  is_verified: boolean;
  created_by?: number;
  created_at: string;
  updated_at: string;
}

export interface CreateStorageProviderRequest {
  provider: string;
  endpoint?: string;
  region?: string;
  bucket?: string;
  access_key?: string;
  secret_key?: string;
  force_path_style?: boolean;
}

export interface TestResult {
  success: boolean;
  message: string;
}

export interface MigrationTableStatus {
  total: number;
  migrated: number;
  remaining: number;
  failed: number;
}

export interface MigrationStatus {
  [table: string]: MigrationTableStatus;
}

export const storageApi = {
  async listProviders(): Promise<StorageProvider[]> {
    const res = await apiClient.get('/settings/storage/providers');
    return res.data.data || res.data;
  },

  async createProvider(data: CreateStorageProviderRequest): Promise<StorageProvider> {
    const res = await apiClient.post('/settings/storage/providers', data);
    return res.data.data || res.data;
  },

  async testProvider(id: number): Promise<TestResult> {
    const res = await apiClient.post(`/settings/storage/providers/${id}/test`);
    return res.data.data || res.data;
  },

  async activateProvider(id: number): Promise<StorageProvider> {
    const res = await apiClient.patch(`/settings/storage/providers/${id}/activate`);
    return res.data.data || res.data;
  },

  async deleteProvider(id: number): Promise<void> {
    await apiClient.delete(`/settings/storage/providers/${id}`);
  },

  async getMigrationStatus(): Promise<MigrationStatus> {
    const res = await apiClient.get('/settings/storage/migration/status');
    return res.data.data || res.data;
  },
};

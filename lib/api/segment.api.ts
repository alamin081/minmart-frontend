import apiClient from './client';

export interface UserSegment {
  id: number;
  segment_type: string;
  document_url: string | null;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
  user?: {
    id: number;
    full_name: string;
    email: string;
    phone: string;
  };
}

export const segmentApi = {
  async createRequest(data: { segment_type: string; document_url?: string }): Promise<UserSegment> {
    const res = await apiClient.post('/users/segments', data);
    return res.data.data || res.data;
  },

  async getMySegments(): Promise<UserSegment[]> {
    const res = await apiClient.get('/users/segments/my');
    return res.data.data || res.data;
  },

  async getPendingRequests(): Promise<UserSegment[]> {
    const res = await apiClient.get('/users/segments/pending');
    return res.data.data || res.data;
  },

  async verifyRequest(id: number, approve: boolean): Promise<UserSegment | void> {
    const res = await apiClient.patch(`/users/segments/${id}/verify`, { approve });
    return res.data.data || res.data;
  },
};

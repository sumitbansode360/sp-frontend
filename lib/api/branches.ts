import api from '../axios';
import { Branch, BranchListResponse } from '@/types/branch';

export const branchesApi = {
  list: async (params?: {
    search?: string;
    branch_name__icontains?: string;
    state?: string;
    city?: string;
    page?: number;
    page_size?: number;
    ordering?: string;
  }): Promise<BranchListResponse> => {
    const response = await api.get('/api/branches/', { params });
    return response.data;
  },

  get: async (id: string): Promise<Branch> => {
    const response = await api.get(`/api/branches/${id}/`);
    return response.data;
  },

  getStates: async (): Promise<string[]> => {
    const response = await api.get('/api/branches/states/');
    return response.data;
  },

  getCities: async (state: string): Promise<string[]> => {
    const response = await api.get('/api/branches/cities/', { params: { state } });
    return response.data;
  },
};

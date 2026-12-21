import api from '../axios';
import { Branch, BranchListResponse } from '@/types/branch';

export const branchesApi = {
  list: async (params?: {
    search?: string;
    branch_name__icontains?: string;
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
};

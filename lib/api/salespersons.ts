import api from '../axios';
import {
  SalesPerson,
  SalesPersonListResponse,
  SalesPersonCreateRequest,
  SalesPersonUpdateRequest,
  AddBranchRequest,
  RemoveBranchRequest,
} from '@/types/salesperson';

export const salespersonsApi = {
  list: async (params?: {
    search?: string;
    status?: string;
    branch?: string;
    sp_unique_id?: string;
    sp_name__icontains?: string;
    irdai_urn?: string;
    certificate_expiry_date__gte?: string;
    certificate_expiry_date__lte?: string;
    effective_date__gte?: string;
    effective_date__lte?: string;
    page?: number;
    page_size?: number;
    ordering?: string;
  }): Promise<SalesPersonListResponse> => {
    const response = await api.get('/api/salespersons/', { params });
    return response.data;
  },

  get: async (id: string): Promise<SalesPerson> => {
    const response = await api.get(`/api/salespersons/${id}/`);
    return response.data;
  },

  create: async (data: SalesPersonCreateRequest): Promise<SalesPerson> => {
    // If pan_card is a File, use FormData for multipart upload
    if (data.pan_card instanceof File) {
      const formData = new FormData();
      Object.keys(data).forEach((key) => {
        if (key === 'pan_card' && data.pan_card instanceof File) {
          formData.append('pan_card', data.pan_card);
        } else if (key === 'branches' && Array.isArray(data.branches)) {
          data.branches.forEach((branch) => formData.append('branches', branch));
        } else if (data[key as keyof SalesPersonCreateRequest] !== undefined) {
          formData.append(key, String(data[key as keyof SalesPersonCreateRequest]));
        }
      });
      const response = await api.post('/api/salespersons/', formData);
      return response.data;
    }
    // Regular JSON request without file
    const response = await api.post('/api/salespersons/', data);
    return response.data;
  },

  update: async (id: string, data: SalesPersonUpdateRequest): Promise<SalesPerson> => {
    // If pan_card is a File, use FormData for multipart upload
    if (data.pan_card instanceof File) {
      const formData = new FormData();
      Object.keys(data).forEach((key) => {
        if (key === 'pan_card' && data.pan_card instanceof File) {
          formData.append('pan_card', data.pan_card);
        } else if (key === 'branches' && Array.isArray(data.branches)) {
          data.branches.forEach((branch) => formData.append('branches', branch));
        } else if (data[key as keyof SalesPersonUpdateRequest] !== undefined) {
          formData.append(key, String(data[key as keyof SalesPersonUpdateRequest]));
        }
      });
      const response = await api.patch(`/api/salespersons/${id}/`, formData);
      return response.data;
    }
    // Regular JSON request without file
    const response = await api.patch(`/api/salespersons/${id}/`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/salespersons/${id}/`);
  },

  getMappings: async (id: string, params?: {
    page?: number;
    page_size?: number;
    branch?: string;
    status?: string;
  }) => {
    const response = await api.get(`/api/salespersons/${id}/mappings/`, { params });
    return response.data;
  },

  addBranch: async (id: string, data: AddBranchRequest): Promise<void> => {
    await api.post(`/api/salespersons/${id}/add_branch/`, data);
  },

  removeBranch: async (id: string, data: RemoveBranchRequest): Promise<void> => {
    await api.post(`/api/salespersons/${id}/remove_branch/`, data);
  },

  uploadPanCard: async (id: string, file: File): Promise<void> => {
    const formData = new FormData();
    formData.append('pan_card', file);
    // Don't set Content-Type header - let browser set it with boundary
    await api.put(`/api/salespersons/${id}/pan-card/`, formData);
  },

  downloadPanCard: async (id: string): Promise<Blob> => {
    const response = await api.get(`/api/salespersons/${id}/pan-card/`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

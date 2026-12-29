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
    branch_mapping?: string;
    current_working_branch?: string;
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
    // If pan_card or e_sign is a File, use FormData for multipart upload
    if (data.pan_card instanceof File || data.e_sign instanceof File) {
      const formData = new FormData();
      Object.keys(data).forEach((key) => {
        if (key === 'pan_card' && data.pan_card instanceof File) {
          formData.append('pan_card', data.pan_card);
        } else if (key === 'e_sign' && data.e_sign instanceof File) {
          formData.append('e_sign', data.e_sign);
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
    // If pan_card or e_sign is a File, use FormData for multipart upload
    if (data.pan_card instanceof File || data.e_sign instanceof File) {
      const formData = new FormData();
      Object.keys(data).forEach((key) => {
        if (key === 'pan_card' && data.pan_card instanceof File) {
          formData.append('pan_card', data.pan_card);
        } else if (key === 'e_sign' && data.e_sign instanceof File) {
          formData.append('e_sign', data.e_sign);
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

  uploadESign: async (id: string, file: File): Promise<void> => {
    const formData = new FormData();
    formData.append('e_sign', file);
    // Don't set Content-Type header - let browser set it with boundary
    await api.put(`/api/salespersons/${id}/e-sign/`, formData);
  },

  downloadESign: async (id: string): Promise<Blob> => {
    const response = await api.get(`/api/salespersons/${id}/e-sign/`, {
      responseType: 'blob',
    });
    return response.data;
  },

  downloadBulkTemplate: async (): Promise<void> => {
    const response = await api.get('/api/salespersons/bulk-template/', {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'SP_Bulk_Upload_Template.xlsx';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  },

  bulkUploadSalespersons: async (file: File): Promise<{
    success: boolean;
    data?: any;
    errorBlob?: Blob;
    errorFileName?: string;
  }> => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/api/salespersons/bulk-upload/', formData, {
        responseType: 'blob',
      });

      // Check status code first - 422 means validation errors (XLSX)
      if (response.status === 422) {
        return {
          success: false,
          errorBlob: response.data,
          errorFileName: 'SP_Bulk_Upload_Errors.xlsx',
        };
      }

      // For other status codes, check content type
      const contentTypeHeader = response.headers['content-type'] || '';
      const contentType = contentTypeHeader.toLowerCase();

      if (contentType.includes('application/json')) {
        const text = await response.data.text();
        const data = JSON.parse(text);
        return { success: true, data };
      } else if (contentType.includes('spreadsheetml') || contentType.includes('sheet')) {
        return {
          success: false,
          errorBlob: response.data,
          errorFileName: 'SP_Bulk_Upload_Errors.xlsx',
        };
      }

      // Fallback: try to parse as JSON
      try {
        const text = await response.data.text();
        const data = JSON.parse(text);
        return { success: true, data };
      } catch {
        return {
          success: false,
          errorBlob: response.data,
          errorFileName: 'SP_Bulk_Upload_Errors.xlsx',
        };
      }
    } catch (error: any) {
      // Axios throws error for 4xx status codes - handle 422 specifically
      if (error.response?.status === 422) {
        const contentTypeHeader = error.response.headers['content-type'] || '';
        const contentType = contentTypeHeader.toLowerCase();

        if (contentType.includes('spreadsheetml') || contentType.includes('sheet')) {
          return {
            success: false,
            errorBlob: error.response.data,
            errorFileName: 'SP_Bulk_Upload_Errors.xlsx',
          };
        }
      }
      // Re-throw other errors
      throw error;
    }
  },
};

import api from '../axios';

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string | null;
  actor_email: string | null;
  actor_name: string | null;
  action: string;
  action_display: string;
  entity_type: string;
  entity_id: string;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  source: string;
  source_display: string;
}

export interface AuditLogListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: AuditLog[];
}

export const auditLogsApi = {
  list: async (params?: {
    actor?: string;
    action?: string;
    entity_type?: string;
    entity_id?: string;
    source?: string;
    timestamp_after?: string;
    timestamp_before?: string;
    search?: string;
    page?: number;
    page_size?: number;
    ordering?: string;
  }): Promise<AuditLogListResponse> => {
    const response = await api.get('/api/audit-logs/', { params });
    return response.data;
  },

  get: async (id: string): Promise<AuditLog> => {
    const response = await api.get(`/api/audit-logs/${id}/`);
    return response.data;
  },
};

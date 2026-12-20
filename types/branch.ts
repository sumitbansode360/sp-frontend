export interface Branch {
  id: string;
  branch_name: string;
  branch_code?: string;
  is_active: boolean;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface BranchCreateRequest {
  branch_name: string;
  branch_code?: string;
}

export interface BranchUpdateRequest {
  branch_name: string;
  branch_code?: string;
  is_active?: boolean;
}

export interface BranchListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Branch[];
}

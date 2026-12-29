export interface Branch {
  id: string;
  cas_branch_id?: string;
  branch_name: string;
  branch_code?: string;
  state?: string;
  city?: string;
  is_active: boolean;
  last_synced_at?: string;
  created_at: string;
  updated_at: string;
}

export interface BranchListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Branch[];
}

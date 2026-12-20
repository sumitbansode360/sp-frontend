export interface BranchMapping {
  id: string;
  branch_name: string;
  effective_from: string;
  effective_to: string | null;
  status: 'Active' | 'Inactive';
}

export interface SalesPerson {
  id: string;
  sp_unique_id: string;
  sp_name: string;
  irdai_urn: string;
  certificate_expiry_date: string;
  mobile_number: string;
  email_id: string;
  status: 'Active' | 'Inactive' | 'Exited';
  effective_date: string;
  pan_number: string;
  aadhaar_number: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  branches?: string[]; // For list view
  branch_mappings?: BranchMapping[]; // For detail view
}

export interface SalesPersonCreateRequest {
  sp_unique_id: string;
  sp_name: string;
  irdai_urn: string;
  certificate_expiry_date: string;
  mobile_number: string;
  email_id: string;
  status: 'Active' | 'Inactive' | 'Exited';
  effective_date: string;
  pan_number: string;
  aadhaar_number: string;
  branches: string[];
}

export interface SalesPersonUpdateRequest {
  status?: 'Active' | 'Inactive' | 'Exited';
  branches?: string[];
  add_branches?: string[];
  remove_branches?: string[];
}

export interface SalesPersonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: SalesPerson[];
}

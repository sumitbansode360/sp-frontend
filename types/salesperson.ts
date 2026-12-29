export interface BranchMapping {
  id: string;
  branch_name: string;
  branch_code?: string;
  effective_from: string;
  effective_to: string | null;
  status: 'Active' | 'Inactive';
}

export interface BranchMappingListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: BranchMapping[];
}

export interface SalesPerson {
  id: string;
  sp_unique_id: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  sp_name?: string; // Computed full name for backward compatibility
  irdai_urn: string;
  certificate_expiry_date: string;
  effective_date: string;
  mobile_number: string;
  email_id: string;
  status: 'Active' | 'Inactive' | 'Exited';
  pan_number: string; // Masked in responses
  aadhaar_number: string; // Masked in responses
  has_pan_card: boolean;
  has_e_sign: boolean;
  branches?: string[]; // For list view - active branch names only
  branch_mappings?: BranchMapping[]; // For detail view - full history
  training_id?: string;
  current_working_branch?: string;
  current_working_branch_code?: string;
  created_at: string;
  updated_at: string;
}

export interface SalesPersonCreateRequest {
  sp_unique_id: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  irdai_urn: string;
  certificate_expiry_date: string;
  effective_date: string;
  mobile_number: string;
  email_id: string;
  status: 'Active' | 'Inactive' | 'Exited';
  pan_number: string;
  aadhaar_number: string;
  branches: string[];
  pan_card?: File;
  e_sign?: File;
  current_working_branch?: string;
}

export interface SalesPersonUpdateRequest {
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  irdai_urn?: string;
  certificate_expiry_date?: string;
  effective_date?: string;
  mobile_number?: string;
  email_id?: string;
  status?: 'Active' | 'Inactive' | 'Exited';
  pan_number?: string;
  aadhaar_number?: string;
  branches?: string[];
  pan_card?: File;
  e_sign?: File;
  training_id?: string;
  current_working_branch?: string;
}

export interface SalesPersonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: SalesPerson[];
}

export interface AddBranchRequest {
  branch_name: string;
}

export interface RemoveBranchRequest {
  branch_name: string;
}

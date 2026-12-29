export interface Staff {
  UserID: number;
  FullName: string;
  Email: string;
  Phone: string | null;
  Address: string | null;
  IsActive: boolean;
  CreatedAt: string;
  UpdatedAt?: string;
}

export interface StaffListResponse {
  success: boolean;
  count: number;
  staff: Staff[];
}

export interface StaffDetailResponse {
  success: boolean;
  staff: Staff;
}

export interface StaffResponse {
  success: boolean;
  message: string;
  staff: Staff;
}

export interface CreateStaffRequest {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
}

export interface UpdateStaffRequest {
  fullName: string;
  phone?: string;
  address?: string;
}

export interface UpdateStaffStatusRequest {
  isActive: boolean;
}
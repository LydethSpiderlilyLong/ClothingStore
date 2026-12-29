export interface Auth {}

export interface User {
  userId: number;
  fullName: string;
  email: string;
  phone: string | null;
  address: string | null;
  role: 'Admin' | 'Staff' | 'Customer';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  user: User;
}

export interface RefreshTokenResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}

export interface CurrentUserResponse {
  success: boolean;
  user: User;
}

export interface LogoutResponse {
  success: boolean;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
}

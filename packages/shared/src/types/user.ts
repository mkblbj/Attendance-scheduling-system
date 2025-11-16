/**
 * User related types
 */

export enum UserRole {
  ADMIN = 'admin',
  STAFF = 'staff',
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  full_name: string;
  phone?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  full_name: string;
  phone?: string;
}

export interface AuthResponse {
  user: User;
  access_token: string;
  token_type?: string;
}


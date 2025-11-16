/**
 * Authentication service
 */
import type { LoginRequest, RegisterRequest, AuthResponse } from '@attendance/shared';
import { apiClient } from './api';

export const authService = {
  /**
   * User login
   */
  async login(data: LoginRequest): Promise<AuthResponse> {
    return apiClient.post('/auth/login', data);
  },

  /**
   * User register (admin only)
   */
  async register(data: RegisterRequest): Promise<AuthResponse> {
    return apiClient.post('/auth/register', data);
  },

  /**
   * User logout
   */
  async logout(): Promise<void> {
    // Backend doesn't have logout endpoint yet
    // Just clear client-side data
    return Promise.resolve();
  },
};


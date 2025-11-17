/**
 * User management service
 */
import { apiClient } from './api';
import type {
  User,
  CreateUserRequest,
  UpdateUserRequest,
  UserListResponse,
  FetchUsersParams,
} from '@attendance/shared';

export const userService = {
  /**
   * Get users list with pagination and filters
   */
  async getUsers(params: FetchUsersParams = {}): Promise<UserListResponse> {
    return apiClient.get('/admin/users', { params });
  },

  /**
   * Get single user by ID
   */
  async getUserById(id: string): Promise<User> {
    return apiClient.get(`/admin/users/${id}`);
  },

  /**
   * Create new user
   */
  async createUser(data: CreateUserRequest): Promise<User> {
    return apiClient.post('/admin/users', data);
  },

  /**
   * Update user information
   */
  async updateUser(id: string, data: UpdateUserRequest): Promise<User> {
    return apiClient.patch(`/admin/users/${id}`, data);
  },

  /**
   * Delete user (soft delete)
   */
  async deleteUser(id: string): Promise<void> {
    return apiClient.delete(`/admin/users/${id}`);
  },
};


/**
 * User management store
 */
import { create } from 'zustand';
import type {
  User,
  CreateUserRequest,
  UpdateUserRequest,
  FetchUsersParams,
} from '@attendance/shared';
import { userService } from '../services/user.service';

interface UserState {
  users: User[];
  currentUser: User | null;
  total: number;
  loading: boolean;
  error: string | null;

  // Actions
  fetchUsers: (params?: FetchUsersParams) => Promise<void>;
  fetchUserById: (id: string) => Promise<void>;
  createUser: (data: CreateUserRequest) => Promise<void>;
  updateUser: (id: string, data: UpdateUserRequest) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  users: [],
  currentUser: null,
  total: 0,
  loading: false,
  error: null,

  fetchUsers: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await userService.getUsers(params);
      set({
        users: response.items,
        total: response.total,
        loading: false,
      });
    } catch (error: any) {
      set({
        error: error.message || '获取用户列表失败',
        loading: false,
      });
      throw error;
    }
  },

  fetchUserById: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const user = await userService.getUserById(id);
      set({
        currentUser: user,
        loading: false,
      });
    } catch (error: any) {
      set({
        error: error.message || '获取用户信息失败',
        loading: false,
      });
      throw error;
    }
  },

  createUser: async (data: CreateUserRequest) => {
    set({ loading: true, error: null });
    try {
      await userService.createUser(data);
      set({ loading: false });
    } catch (error: any) {
      set({
        error: error.message || '创建用户失败',
        loading: false,
      });
      throw error;
    }
  },

  updateUser: async (id: string, data: UpdateUserRequest) => {
    set({ loading: true, error: null });
    try {
      await userService.updateUser(id, data);
      set({ loading: false });
    } catch (error: any) {
      set({
        error: error.message || '更新用户失败',
        loading: false,
      });
      throw error;
    }
  },

  deleteUser: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await userService.deleteUser(id);
      set({ loading: false });
    } catch (error: any) {
      set({
        error: error.message || '删除用户失败',
        loading: false,
      });
      throw error;
    }
  },

  setLoading: (loading: boolean) => set({ loading }),

  setError: (error: string | null) => set({ error }),

  clearError: () => set({ error: null }),
}));


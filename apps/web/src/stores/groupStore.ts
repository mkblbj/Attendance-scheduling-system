/**
 * Group Store using Zustand
 */
import { create } from 'zustand';
import type { CreateGroupRequest, Group, GroupWithMembers, UpdateGroupRequest } from '@attendance/shared';
import * as groupService from '../services/groupService';

interface GroupState {
  // State
  groups: Group[];
  currentGroup: GroupWithMembers | null;
  total: number;
  loading: boolean;
  error: string | null;

  // Actions
  fetchGroups: (params?: groupService.GetGroupsParams) => Promise<void>;
  fetchGroupById: (groupId: string) => Promise<void>;
  createGroup: (data: CreateGroupRequest) => Promise<Group>;
  updateGroup: (groupId: string, data: UpdateGroupRequest) => Promise<Group>;
  deleteGroup: (groupId: string) => Promise<void>;
  addMembersToGroup: (groupId: string, userIds: string[]) => Promise<GroupWithMembers>;
  removeMembersFromGroup: (groupId: string, userIds: string[]) => Promise<GroupWithMembers>;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useGroupStore = create<GroupState>((set) => ({
  // Initial state
  groups: [],
  currentGroup: null,
  total: 0,
  loading: false,
  error: null,

  // Actions
  fetchGroups: async (params) => {
    set({ loading: true, error: null });
    try {
      const response = await groupService.getGroups(params);
      set({ groups: response.items, total: response.total, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  fetchGroupById: async (groupId) => {
    set({ loading: true, error: null });
    try {
      const group = await groupService.getGroupById(groupId);
      set({ currentGroup: group, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  createGroup: async (data) => {
    set({ loading: true, error: null });
    try {
      const group = await groupService.createGroup(data);
      set((state) => ({
        groups: [group, ...state.groups],
        total: state.total + 1,
        loading: false,
      }));
      return group;
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updateGroup: async (groupId, data) => {
    set({ loading: true, error: null });
    try {
      const updatedGroup = await groupService.updateGroup(groupId, data);
      set((state) => ({
        groups: state.groups.map((g) => (g.id === groupId ? updatedGroup : g)),
        loading: false,
      }));
      return updatedGroup;
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  deleteGroup: async (groupId) => {
    set({ loading: true, error: null });
    try {
      await groupService.deleteGroup(groupId);
      set((state) => ({
        groups: state.groups.filter((g) => g.id !== groupId),
        total: state.total - 1,
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  addMembersToGroup: async (groupId, userIds) => {
    set({ loading: true, error: null });
    try {
      const group = await groupService.addMembersToGroup(groupId, userIds);
      set((state) => ({
        currentGroup: group,
        groups: state.groups.map((g) => (g.id === groupId ? { ...g, member_count: group.member_count } : g)),
        loading: false,
      }));
      return group;
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  removeMembersFromGroup: async (groupId, userIds) => {
    set({ loading: true, error: null });
    try {
      const group = await groupService.removeMembersFromGroup(groupId, userIds);
      set((state) => ({
        currentGroup: group,
        groups: state.groups.map((g) => (g.id === groupId ? { ...g, member_count: group.member_count } : g)),
        loading: false,
      }));
      return group;
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));


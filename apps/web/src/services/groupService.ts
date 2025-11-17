/**
 * Group API Service
 */
import { apiClient } from './api';
import type {
  AddMembersRequest,
  CreateGroupRequest,
  Group,
  GroupListResponse,
  GroupWithMembers,
  RemoveMembersRequest,
  UpdateGroupRequest,
} from '@attendance/shared';

export interface GetGroupsParams {
  skip?: number;
  limit?: number;
  search?: string;
}

/**
 * Get all groups with pagination
 */
export async function getGroups(params?: GetGroupsParams): Promise<GroupListResponse> {
  return apiClient.get('/admin/groups', {
    params: {
      skip: params?.skip ?? 0,
      limit: params?.limit ?? 50,
      search: params?.search,
    },
  });
}

/**
 * Get a single group by ID
 */
export async function getGroupById(groupId: string): Promise<GroupWithMembers> {
  return apiClient.get(`/admin/groups/${groupId}`);
}

/**
 * Create a new group
 */
export async function createGroup(data: CreateGroupRequest): Promise<Group> {
  return apiClient.post('/admin/groups', data);
}

/**
 * Update a group
 */
export async function updateGroup(groupId: string, data: UpdateGroupRequest): Promise<Group> {
  return apiClient.patch(`/admin/groups/${groupId}`, data);
}

/**
 * Delete a group
 */
export async function deleteGroup(groupId: string): Promise<void> {
  return apiClient.delete(`/admin/groups/${groupId}`);
}

/**
 * Add members to a group
 */
export async function addMembersToGroup(
  groupId: string,
  userIds: string[]
): Promise<GroupWithMembers> {
  const payload: AddMembersRequest = { user_ids: userIds };
  return apiClient.post(`/admin/groups/${groupId}/members`, payload);
}

/**
 * Remove members from a group
 */
export async function removeMembersFromGroup(
  groupId: string,
  userIds: string[]
): Promise<GroupWithMembers> {
  const payload: RemoveMembersRequest = { user_ids: userIds };
  return apiClient.request({
    method: 'DELETE',
    url: `/admin/groups/${groupId}/members`,
    data: payload,
  });
}


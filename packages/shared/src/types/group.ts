/**
 * Group types for group management
 */

export interface Group {
  id: string;
  name: string;
  description: string | null;
  member_count: number;
  created_at: string;
  updated_at: string;
}

export interface UserSimple {
  id: string;
  username: string;
  full_name: string;
  email: string;
}

export interface GroupWithMembers extends Group {
  users: UserSimple[];
}

export interface CreateGroupRequest {
  name: string;
  description?: string | null;
}

export interface UpdateGroupRequest {
  name?: string;
  description?: string | null;
}

export interface GroupListResponse {
  items: Group[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface AddMembersRequest {
  user_ids: string[];
}

export interface RemoveMembersRequest {
  user_ids: string[];
}


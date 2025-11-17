"""Group schemas for request/response validation."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class GroupBase(BaseModel):
    """Base group schema with shared fields."""

    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = None


class GroupCreate(GroupBase):
    """Schema for creating a new group."""

    pass


class GroupUpdate(BaseModel):
    """Schema for updating a group."""

    name: str | None = Field(None, min_length=1, max_length=100)
    description: str | None = None


class GroupResponse(GroupBase):
    """Schema for group response."""

    id: str
    created_at: datetime
    updated_at: datetime
    member_count: int = 0

    model_config = ConfigDict(from_attributes=True)


class GroupWithMembers(GroupResponse):
    """Schema for group response with member details."""

    users: list["UserSimple"] = []

    model_config = ConfigDict(from_attributes=True)


class UserSimple(BaseModel):
    """Simplified user schema for group members."""

    id: str
    username: str
    full_name: str
    email: str

    model_config = ConfigDict(from_attributes=True)


class GroupListResponse(BaseModel):
    """Schema for paginated group list response."""

    items: list[GroupResponse]
    total: int
    page: int
    size: int
    pages: int


class AddMembersRequest(BaseModel):
    """Schema for adding members to a group."""

    user_ids: list[str] = Field(..., min_length=1)


class RemoveMembersRequest(BaseModel):
    """Schema for removing members from a group."""

    user_ids: list[str] = Field(..., min_length=1)


# Update forward references
GroupWithMembers.model_rebuild()


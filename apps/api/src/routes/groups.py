"""Group management API routes."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from ..config.database import get_db_session
from ..schemas.group import (
    AddMembersRequest,
    GroupCreate,
    GroupListResponse,
    GroupResponse,
    GroupUpdate,
    GroupWithMembers,
    RemoveMembersRequest,
)
from ..services.group_service import GroupService
from ..utils.auth_deps import require_admin

router = APIRouter(prefix="/admin/groups", tags=["Admin Groups"])


@router.get("", response_model=GroupListResponse)
async def get_groups(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    search: str | None = Query(None),
    _admin_user=Depends(require_admin),
    session: AsyncSession = Depends(get_db_session),
):
    """
    Get all groups with pagination and search.

    Requires admin authentication.
    """
    service = GroupService(session)
    groups, total = await service.get_groups(skip=skip, limit=limit, search=search)

    # Calculate member count for each group
    group_responses = []
    for group in groups:
        member_count = await service.group_repo.get_group_member_count(group.id)
        group_dict = {
            "id": group.id,
            "name": group.name,
            "description": group.description,
            "created_at": group.created_at,
            "updated_at": group.updated_at,
            "member_count": member_count,
        }
        group_responses.append(group_dict)

    page = (skip // limit) + 1 if limit > 0 else 1
    pages = (total + limit - 1) // limit if limit > 0 else 1

    return GroupListResponse(items=group_responses, total=total, page=page, size=limit, pages=pages)


@router.get("/{group_id}", response_model=GroupWithMembers)
async def get_group_by_id(
    group_id: str,
    _admin_user=Depends(require_admin),
    session: AsyncSession = Depends(get_db_session),
):
    """
    Get a specific group with its members.

    Requires admin authentication.
    """
    service = GroupService(session)
    group = await service.get_group_by_id(group_id, with_members=True)

    member_count = await service.group_repo.get_group_member_count(group.id)
    users_simple = [
        {"id": user.id, "username": user.username, "full_name": user.full_name, "email": user.email}
        for user in group.users
    ]

    return GroupWithMembers(
        id=group.id,
        name=group.name,
        description=group.description,
        created_at=group.created_at,
        updated_at=group.updated_at,
        member_count=member_count,
        users=users_simple,
    )


@router.post("", response_model=GroupResponse, status_code=status.HTTP_201_CREATED)
async def create_group(
    group_data: GroupCreate,
    _admin_user=Depends(require_admin),
    session: AsyncSession = Depends(get_db_session),
):
    """
    Create a new group.

    Requires admin authentication.
    """
    service = GroupService(session)
    group = await service.create_group(group_data)

    return GroupResponse(
        id=group.id,
        name=group.name,
        description=group.description,
        created_at=group.created_at,
        updated_at=group.updated_at,
        member_count=0,
    )


@router.patch("/{group_id}", response_model=GroupResponse)
async def update_group(
    group_id: str,
    group_data: GroupUpdate,
    _admin_user=Depends(require_admin),
    session: AsyncSession = Depends(get_db_session),
):
    """
    Update a group.

    Requires admin authentication.
    """
    service = GroupService(session)
    group = await service.update_group(group_id, group_data)

    member_count = await service.group_repo.get_group_member_count(group.id)

    return GroupResponse(
        id=group.id,
        name=group.name,
        description=group.description,
        created_at=group.created_at,
        updated_at=group.updated_at,
        member_count=member_count,
    )


@router.delete("/{group_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_group(
    group_id: str,
    _admin_user=Depends(require_admin),
    session: AsyncSession = Depends(get_db_session),
):
    """
    Delete a group.

    Requires admin authentication.
    Cannot delete a group that has members.
    """
    service = GroupService(session)
    await service.delete_group(group_id)


@router.post("/{group_id}/members", response_model=GroupWithMembers)
async def add_members_to_group(
    group_id: str,
    request: AddMembersRequest,
    _admin_user=Depends(require_admin),
    session: AsyncSession = Depends(get_db_session),
):
    """
    Add members to a group.

    Requires admin authentication.
    """
    service = GroupService(session)
    group = await service.add_members_to_group(group_id, request.user_ids)

    member_count = await service.group_repo.get_group_member_count(group.id)
    users_simple = [
        {"id": user.id, "username": user.username, "full_name": user.full_name, "email": user.email}
        for user in group.users
    ]

    return GroupWithMembers(
        id=group.id,
        name=group.name,
        description=group.description,
        created_at=group.created_at,
        updated_at=group.updated_at,
        member_count=member_count,
        users=users_simple,
    )


@router.delete("/{group_id}/members", response_model=GroupWithMembers)
async def remove_members_from_group(
    group_id: str,
    request: RemoveMembersRequest,
    _admin_user=Depends(require_admin),
    session: AsyncSession = Depends(get_db_session),
):
    """
    Remove members from a group.

    Requires admin authentication.
    """
    service = GroupService(session)
    group = await service.remove_members_from_group(group_id, request.user_ids)

    member_count = await service.group_repo.get_group_member_count(group.id)
    users_simple = [
        {"id": user.id, "username": user.username, "full_name": user.full_name, "email": user.email}
        for user in group.users
    ]

    return GroupWithMembers(
        id=group.id,
        name=group.name,
        description=group.description,
        created_at=group.created_at,
        updated_at=group.updated_at,
        member_count=member_count,
        users=users_simple,
    )


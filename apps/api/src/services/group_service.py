"""Group service for business logic."""

import logging

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from ..models.group import Group
from ..repositories.group_repository import GroupRepository
from ..repositories.user_repository import UserRepository
from ..schemas.group import GroupCreate, GroupUpdate

logger = logging.getLogger(__name__)


class GroupService:
    """Service for group-related business logic."""

    def __init__(self, session: AsyncSession):
        self.group_repo = GroupRepository(session)
        self.user_repo = UserRepository(session)

    async def create_group(self, group_data: GroupCreate) -> Group:
        """Create a new group."""
        # Check if group name already exists
        existing_group = await self.group_repo.get_by_name(group_data.name)
        if existing_group:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"分组名称 '{group_data.name}' 已存在",
            )

        # Create group
        group = await self.group_repo.create(
            name=group_data.name, description=group_data.description
        )
        await self.group_repo.session.commit()

        logger.info(f"Group created: {group.name} (ID: {group.id})")
        return group

    async def get_groups(
        self, skip: int = 0, limit: int = 50, search: str | None = None
    ) -> tuple[list[Group], int]:
        """Get all groups with pagination."""
        groups, total = await self.group_repo.get_groups_with_pagination(
            skip=skip, limit=limit, search=search
        )
        return groups, total

    async def get_group_by_id(self, group_id: str, with_members: bool = False) -> Group:
        """Get a group by ID."""
        if with_members:
            group = await self.group_repo.get_group_with_members(group_id)
        else:
            group = await self.group_repo.get_by_id(group_id)

        if not group:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=f"分组 ID {group_id} 不存在"
            )

        return group

    async def update_group(self, group_id: str, group_data: GroupUpdate) -> Group:
        """Update a group."""
        group = await self.group_repo.get_by_id(group_id)
        if not group:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=f"分组 ID {group_id} 不存在"
            )

        # Check name uniqueness if name is being updated
        if group_data.name and group_data.name != group.name:
            existing_group = await self.group_repo.get_by_name(group_data.name)
            if existing_group:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"分组名称 '{group_data.name}' 已存在",
                )

        # Update group
        update_data = group_data.model_dump(exclude_unset=True)
        updated_group = await self.group_repo.update(group, **update_data)
        await self.group_repo.session.commit()

        logger.info(f"Group updated: {updated_group.name} (ID: {updated_group.id})")
        return updated_group

    async def delete_group(self, group_id: str) -> None:
        """Delete a group."""
        group = await self.group_repo.get_by_id(group_id)
        if not group:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=f"分组 ID {group_id} 不存在"
            )

        # Check if group has members
        member_count = await self.group_repo.get_group_member_count(group_id)
        if member_count > 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"分组 '{group.name}' 还有 {member_count} 个成员，无法删除。"
                "请先移除所有成员。",
            )

        await self.group_repo.delete(group)
        await self.group_repo.session.commit()

        logger.info(f"Group deleted: {group.name} (ID: {group_id})")

    async def add_members_to_group(self, group_id: str, user_ids: list[str]) -> Group:
        """Add members to a group."""
        # Verify group exists
        group = await self.group_repo.get_by_id(group_id)
        if not group:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=f"分组 ID {group_id} 不存在"
            )

        # Verify all users exist and are not deleted
        for user_id in user_ids:
            user = await self.user_repo.get_by_id(user_id)
            if not user or user.deleted_at:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"用户 ID {user_id} 不存在或已被删除",
                )

        # Add users to group
        await self.group_repo.add_users_to_group(group_id, user_ids)
        await self.group_repo.session.commit()

        # Reload group with members
        group = await self.group_repo.get_group_with_members(group_id)

        logger.info(f"Added {len(user_ids)} members to group: {group.name} (ID: {group_id})")
        return group

    async def remove_members_from_group(self, group_id: str, user_ids: list[str]) -> Group:
        """Remove members from a group."""
        # Verify group exists
        group = await self.group_repo.get_by_id(group_id)
        if not group:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=f"分组 ID {group_id} 不存在"
            )

        # Remove users from group
        await self.group_repo.remove_users_from_group(group_id, user_ids)
        await self.group_repo.session.commit()

        # Reload group with members
        group = await self.group_repo.get_group_with_members(group_id)

        logger.info(f"Removed {len(user_ids)} members from group: {group.name} (ID: {group_id})")
        return group


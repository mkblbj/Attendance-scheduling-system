"""Group repository."""

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from ..models.group import Group
from ..models.user import User
from ..models.user_group import UserGroup
from .base_repository import BaseRepository


class GroupRepository(BaseRepository[Group]):
    """Group repository with custom queries."""

    def __init__(self, session: AsyncSession):
        super().__init__(Group, session)

    async def get_by_name(self, name: str) -> Group | None:
        """Get group by name."""
        result = await self.session.execute(select(Group).where(Group.name == name))
        return result.scalar_one_or_none()

    async def get_groups_with_pagination(
        self, skip: int = 0, limit: int = 50, search: str | None = None
    ) -> tuple[list[Group], int]:
        """
        Get groups with pagination and search.

        Returns:
            tuple: (list of groups, total count)
        """
        # Build base query
        query = select(Group)
        count_query = select(func.count(Group.id))

        # Apply filters
        if search:
            search_pattern = f"%{search}%"
            filters = [
                or_(Group.name.ilike(search_pattern), Group.description.ilike(search_pattern))
            ]
            query = query.where(*filters)
            count_query = count_query.where(*filters)

        # Get total count
        count_result = await self.session.execute(count_query)
        total = count_result.scalar() or 0

        # Apply pagination and ordering
        query = query.order_by(Group.created_at.desc()).offset(skip).limit(limit)

        # Execute query
        result = await self.session.execute(query)
        groups = list(result.scalars().all())

        return groups, total

    async def get_group_with_members(self, group_id: str) -> Group | None:
        """Get group with its members using eager loading."""
        result = await self.session.execute(
            select(Group).where(Group.id == group_id).options(selectinload(Group.users))
        )
        return result.scalar_one_or_none()

    async def add_users_to_group(self, group_id: str, user_ids: list[str]) -> None:
        """Add users to a group."""
        # Check for existing relationships
        existing_result = await self.session.execute(
            select(UserGroup.user_id).where(
                UserGroup.group_id == group_id, UserGroup.user_id.in_(user_ids)
            )
        )
        existing_user_ids = {row[0] for row in existing_result.all()}

        # Filter out already existing relationships
        new_user_ids = [uid for uid in user_ids if uid not in existing_user_ids]

        if new_user_ids:
            # Bulk insert new relationships
            user_groups = [
                UserGroup(user_id=user_id, group_id=group_id) for user_id in new_user_ids
            ]
            self.session.add_all(user_groups)
            await self.session.flush()

    async def remove_users_from_group(self, group_id: str, user_ids: list[str]) -> None:
        """Remove users from a group."""
        from sqlalchemy import delete

        await self.session.execute(
            delete(UserGroup).where(
                UserGroup.group_id == group_id, UserGroup.user_id.in_(user_ids)
            )
        )
        await self.session.flush()

    async def get_group_member_count(self, group_id: str) -> int:
        """Get the number of members in a group."""
        result = await self.session.execute(
            select(func.count(UserGroup.id)).where(UserGroup.group_id == group_id)
        )
        return result.scalar() or 0

    async def get_group_members(self, group_id: str) -> list[User]:
        """Get all members of a group."""
        result = await self.session.execute(
            select(User)
            .join(UserGroup, UserGroup.user_id == User.id)
            .where(UserGroup.group_id == group_id)
            .where(User.deleted_at.is_(None))  # 只返回未删除的用户
        )
        return list(result.scalars().all())


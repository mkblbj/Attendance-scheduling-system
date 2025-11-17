"""UserGroup repository."""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..models.group import Group
from ..models.user import User
from ..models.user_group import UserGroup
from .base_repository import BaseRepository


class UserGroupRepository(BaseRepository[UserGroup]):
    """UserGroup repository for managing user-group associations."""

    def __init__(self, session: AsyncSession):
        super().__init__(UserGroup, session)

    async def get_by_user_and_group(self, user_id: str, group_id: str) -> UserGroup | None:
        """Get a specific user-group association."""
        result = await self.session.execute(
            select(UserGroup).where(
                UserGroup.user_id == user_id, UserGroup.group_id == group_id
            )
        )
        return result.scalar_one_or_none()

    async def get_groups_by_user(self, user_id: str) -> list[Group]:
        """Get all groups for a specific user."""
        result = await self.session.execute(
            select(Group)
            .join(UserGroup, UserGroup.group_id == Group.id)
            .where(UserGroup.user_id == user_id)
        )
        return list(result.scalars().all())

    async def get_users_by_group(self, group_id: str) -> list[User]:
        """Get all users in a specific group."""
        result = await self.session.execute(
            select(User)
            .join(UserGroup, UserGroup.user_id == User.id)
            .where(UserGroup.group_id == group_id)
            .where(User.deleted_at.is_(None))  # 只返回未删除的用户
        )
        return list(result.scalars().all())

    async def bulk_create(self, relationships: list[dict]) -> list[UserGroup]:
        """Bulk create user-group relationships."""
        user_groups = [
            UserGroup(user_id=rel["user_id"], group_id=rel["group_id"]) for rel in relationships
        ]
        self.session.add_all(user_groups)
        await self.session.flush()
        return user_groups


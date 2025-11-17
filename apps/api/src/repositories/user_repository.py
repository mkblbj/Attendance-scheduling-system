"""User repository."""

from datetime import datetime

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..models.user import User, UserRole
from .base_repository import BaseRepository


class UserRepository(BaseRepository[User]):
    """User repository with custom queries."""

    def __init__(self, session: AsyncSession):
        super().__init__(User, session)

    async def get_by_username(self, username: str, include_deleted: bool = False) -> User | None:
        """Get user by username."""
        query = select(User).where(User.username == username)
        if not include_deleted:
            query = query.where(User.deleted_at.is_(None))
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def get_by_email(self, email: str, include_deleted: bool = False) -> User | None:
        """Get user by email."""
        query = select(User).where(User.email == email)
        if not include_deleted:
            query = query.where(User.deleted_at.is_(None))
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def create_user(
        self,
        username: str,
        email: str,
        password_hash: str,
        full_name: str,
        phone: str | None = None,
        role: UserRole = UserRole.STAFF
    ) -> User:
        """Create new user."""
        return await self.create(
            username=username,
            email=email,
            password_hash=password_hash,
            full_name=full_name,
            phone=phone,
            role=role
        )

    async def get_users_with_pagination(
        self,
        skip: int = 0,
        limit: int = 50,
        search: str | None = None,
        role: str | None = None,
        is_active: bool | None = None
    ) -> tuple[list[User], int]:
        """
        Get users with pagination and filters.
        默认只返回未删除的用户（deleted_at IS NULL）

        Returns:
            tuple: (list of users, total count)
        """
        # Build base query
        query = select(User)
        count_query = select(func.count(User.id))

        # Apply filters
        filters = []

        # 默认排除已删除的用户
        filters.append(User.deleted_at.is_(None))

        if search:
            search_pattern = f"%{search}%"
            filters.append(
                or_(
                    User.username.ilike(search_pattern),
                    User.email.ilike(search_pattern),
                    User.full_name.ilike(search_pattern)
                )
            )

        if role:
            filters.append(User.role == role)

        if is_active is not None:
            filters.append(User.is_active == is_active)

        if filters:
            query = query.where(*filters)
            count_query = count_query.where(*filters)

        # Get total count
        count_result = await self.session.execute(count_query)
        total = count_result.scalar() or 0

        # Apply pagination and ordering
        query = query.order_by(User.created_at.desc()).offset(skip).limit(limit)

        # Execute query
        result = await self.session.execute(query)
        users = list(result.scalars().all())

        return users, total

    async def update_user(self, user_id: str, **kwargs) -> User | None:
        """Update user by ID."""
        user = await self.get_by_id(user_id)
        if not user:
            return None

        return await self.update(user, **kwargs)

    async def soft_delete(self, user_id: str) -> User | None:
        """Soft delete user by setting deleted_at timestamp."""
        user = await self.get_by_id(user_id)
        if not user:
            return None

        return await self.update(user, deleted_at=datetime.utcnow())


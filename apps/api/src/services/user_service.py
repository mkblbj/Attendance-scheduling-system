"""User service for business logic."""
import logging
import math

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from ..models.user import UserRole
from ..repositories.user_repository import UserRepository
from ..schemas.user import UserCreate, UserListResponse, UserResponse, UserUpdate
from ..utils.password import hash_password

logger = logging.getLogger(__name__)


class UserService:
    """Service layer for user management operations."""

    def __init__(self, session: AsyncSession):
        self.repository = UserRepository(session)

    async def create_user(self, user_data: UserCreate) -> UserResponse:
        """
        Create a new user.

        Args:
            user_data: User creation data

        Returns:
            UserResponse with created user data

        Raises:
            HTTPException: If username or email already exists
        """
        # Check username uniqueness
        existing_user = await self.repository.get_by_username(user_data.username)
        if existing_user:
            logger.warning(f"Username already exists: {user_data.username}")
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="用户名已存在"
            )

        # Check email uniqueness
        existing_email = await self.repository.get_by_email(user_data.email)
        if existing_email:
            logger.warning(f"Email already exists: {user_data.email}")
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="邮箱已存在"
            )

        # Hash password
        password_hash = hash_password(user_data.password)

        # Create user
        user = await self.repository.create_user(
            username=user_data.username,
            email=user_data.email,
            password_hash=password_hash,
            full_name=user_data.full_name,
            phone=user_data.phone,
            role=UserRole(user_data.role)
        )

        logger.info(f"User created: {user.username} (ID: {user.id})")

        return UserResponse.model_validate(user)

    async def get_users(
        self,
        skip: int = 0,
        limit: int = 50,
        search: str | None = None,
        role: str | None = None,
        is_active: bool | None = None
    ) -> UserListResponse:
        """
        Get users with pagination and filters.

        Args:
            skip: Number of records to skip
            limit: Maximum number of records to return
            search: Search term for username, email, or full name
            role: Filter by role
            is_active: Filter by active status

        Returns:
            UserListResponse with paginated user list
        """
        # Validate and limit page size
        limit = min(limit, 100)
        limit = max(limit, 1)

        users, total = await self.repository.get_users_with_pagination(
            skip=skip,
            limit=limit,
            search=search,
            role=role,
            is_active=is_active
        )

        # Calculate pagination info
        page = (skip // limit) + 1 if limit > 0 else 1
        pages = math.ceil(total / limit) if limit > 0 and total > 0 else 1

        user_responses = [UserResponse.model_validate(user) for user in users]

        return UserListResponse(
            items=user_responses,
            total=total,
            page=page,
            size=limit,
            pages=pages
        )

    async def get_user_by_id(self, user_id: str) -> UserResponse:
        """
        Get user by ID.

        Args:
            user_id: User ID

        Returns:
            UserResponse with user data

        Raises:
            HTTPException: If user not found
        """
        user = await self.repository.get_by_id(user_id)

        if not user:
            logger.warning(f"User not found: {user_id}")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="用户不存在"
            )

        return UserResponse.model_validate(user)

    async def update_user(self, user_id: str, user_data: UserUpdate) -> UserResponse:
        """
        Update user information.

        Args:
            user_id: User ID
            user_data: User update data

        Returns:
            UserResponse with updated user data

        Raises:
            HTTPException: If user not found or email already exists
        """
        user = await self.repository.get_by_id(user_id)

        if not user:
            logger.warning(f"User not found: {user_id}")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="用户不存在"
            )

        # Prepare update data
        update_data = {}

        # Check email uniqueness if being updated
        if user_data.email and user_data.email != user.email:
            existing_email = await self.repository.get_by_email(user_data.email)
            if existing_email:
                logger.warning(f"Email already exists: {user_data.email}")
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="邮箱已存在"
                )
            update_data['email'] = user_data.email

        # Update other fields if provided
        if user_data.full_name is not None:
            update_data['full_name'] = user_data.full_name

        if user_data.phone is not None:
            update_data['phone'] = user_data.phone

        if user_data.role is not None:
            update_data['role'] = UserRole(user_data.role)

        if user_data.is_active is not None:
            update_data['is_active'] = user_data.is_active

        # Hash password if being updated
        if user_data.password:
            update_data['password_hash'] = hash_password(user_data.password)

        # Update user
        if update_data:
            user = await self.repository.update_user(user_id, **update_data)
            logger.info(f"User updated: {user.username} (ID: {user_id})")

        return UserResponse.model_validate(user)

    async def delete_user(self, user_id: str, current_user_id: str) -> None:
        """
        Soft delete user.

        Args:
            user_id: User ID to delete
            current_user_id: Current user's ID (cannot delete self)

        Raises:
            HTTPException: If user not found or trying to delete self
        """
        if user_id == current_user_id:
            logger.warning(f"User attempted to delete self: {user_id}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="不能删除自己的账号"
            )

        user = await self.repository.get_by_id(user_id)

        if not user:
            logger.warning(f"User not found: {user_id}")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="用户不存在"
            )

        # Soft delete
        await self.repository.soft_delete(user_id)
        logger.info(f"User soft deleted: {user.username} (ID: {user_id})")


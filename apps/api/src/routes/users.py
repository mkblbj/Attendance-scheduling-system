"""User management routes for admin."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from ..config.database import get_db_session
from ..models.user import User
from ..schemas.user import UserCreate, UserListResponse, UserResponse, UserUpdate
from ..services.user_service import UserService
from ..utils.auth_deps import require_admin

router = APIRouter(prefix="/admin/users", tags=["User Management"])


@router.get("", response_model=UserListResponse)
async def get_users(
    skip: int = Query(0, ge=0, description="跳过的记录数"),
    limit: int = Query(50, ge=1, le=1000, description="返回的最大记录数"),
    search: str | None = Query(None, description="搜索用户名、邮箱或姓名"),
    role: str | None = Query(None, pattern="^(admin|staff)$", description="按角色筛选"),
    is_active: bool | None = Query(None, description="按激活状态筛选"),
    session: AsyncSession = Depends(get_db_session),
    admin: User = Depends(require_admin)
):
    """
    获取用户列表（分页）

    需要管理员权限。
    """
    user_service = UserService(session)
    return await user_service.get_users(
        skip=skip,
        limit=limit,
        search=search,
        role=role,
        is_active=is_active
    )


@router.get("/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: str,
    session: AsyncSession = Depends(get_db_session),
    admin: User = Depends(require_admin)
):
    """
    获取单个用户详情

    需要管理员权限。
    """
    user_service = UserService(session)
    return await user_service.get_user_by_id(user_id)


@router.post("", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_user(
    user_data: UserCreate,
    session: AsyncSession = Depends(get_db_session),
    admin: User = Depends(require_admin)
):
    """
    创建新用户

    需要管理员权限。
    """
    user_service = UserService(session)
    return await user_service.create_user(user_data)


@router.patch("/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: str,
    user_data: UserUpdate,
    session: AsyncSession = Depends(get_db_session),
    admin: User = Depends(require_admin)
):
    """
    更新用户信息

    需要管理员权限。所有字段都是可选的。
    """
    user_service = UserService(session)
    return await user_service.update_user(user_id, user_data)


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    user_id: str,
    session: AsyncSession = Depends(get_db_session),
    admin: User = Depends(require_admin)
):
    """
    删除用户（软删除）

    需要管理员权限。不能删除自己的账号。
    """
    user_service = UserService(session)
    await user_service.delete_user(user_id, admin.id)
    return None


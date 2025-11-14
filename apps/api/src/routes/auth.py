"""Authentication routes."""
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from ..config.database import get_db_session
from ..services.auth_service import AuthService
from ..schemas.user import UserRegisterRequest, UserLoginRequest, AuthResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register(
    request: UserRegisterRequest,
    session: AsyncSession = Depends(get_db_session)
):
    """用户注册"""
    auth_service = AuthService(session)
    return await auth_service.register(request)


@router.post("/login", response_model=AuthResponse)
async def login(
    request: UserLoginRequest,
    session: AsyncSession = Depends(get_db_session)
):
    """用户登录"""
    auth_service = AuthService(session)
    return await auth_service.login(request)


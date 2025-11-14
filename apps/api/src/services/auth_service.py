"""Authentication service."""
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status
from ..repositories.user_repository import UserRepository
from ..utils.password import hash_password, verify_password
from ..utils.jwt import create_access_token
from ..schemas.user import UserRegisterRequest, UserLoginRequest, AuthResponse, UserResponse


class AuthService:
    """Authentication business logic."""
    
    def __init__(self, session: AsyncSession):
        self.session = session
        self.user_repo = UserRepository(session)
    
    async def register(self, request: UserRegisterRequest) -> AuthResponse:
        """Register new user."""
        # 检查用户名是否已存在
        existing_user = await self.user_repo.get_by_username(request.username)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="用户名已存在"
            )
        
        # 检查邮箱是否已存在
        existing_email = await self.user_repo.get_by_email(request.email)
        if existing_email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="邮箱已被注册"
            )
        
        # 哈希密码
        password_hash = hash_password(request.password)
        
        # 创建用户
        user = await self.user_repo.create_user(
            username=request.username,
            email=request.email,
            password_hash=password_hash,
            full_name=request.full_name,
            phone=request.phone
        )
        
        # 生成 token
        access_token = create_access_token(data={"sub": user.id, "role": user.role.value})
        
        return AuthResponse(
            user=UserResponse.model_validate(user),
            access_token=access_token
        )
    
    async def login(self, request: UserLoginRequest) -> AuthResponse:
        """User login."""
        # 查找用户
        user = await self.user_repo.get_by_username(request.username)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="用户名或密码错误"
            )
        
        # 验证密码
        if not verify_password(request.password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="用户名或密码错误"
            )
        
        # 检查账号是否激活
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="账号已被禁用"
            )
        
        # 生成 token
        access_token = create_access_token(data={"sub": user.id, "role": user.role.value})
        
        return AuthResponse(
            user=UserResponse.model_validate(user),
            access_token=access_token,
            token_type="bearer"
        )


# 11. Backend Architecture

## 11.1 Service Architecture (Traditional Server)

后端采用传统的分层服务架构,运行为长期存在的 FastAPI 应用。

### Controller/Route Organization

```
apps/api/src/
├── main.py                 # FastAPI 应用入口
├── config/                 # 配置管理
│   ├── settings.py         # Pydantic Settings
│   └── database.py         # 数据库连接
├── routes/                 # API 路由
│   ├── __init__.py
│   ├── auth.py
│   ├── users.py
│   ├── groups.py
│   ├── shifts.py
│   ├── preferences.py
│   ├── schedule.py
│   ├── attendance.py
│   ├── reports.py
│   └── holidays.py
├── services/               # 业务逻辑层
│   ├── __init__.py
│   ├── auth_service.py
│   ├── user_service.py
│   ├── schedule_service.py
│   ├── scheduling_engine.py  # 排班算法
│   ├── attendance_service.py
│   ├── report_service.py
│   └── audit_service.py
├── repositories/           # 数据访问层
│   ├── __init__.py
│   ├── base_repository.py
│   ├── user_repository.py
│   ├── schedule_repository.py
│   └── ...
├── models/                 # SQLAlchemy ORM 模型
│   ├── __init__.py
│   ├── user.py
│   ├── group.py
│   ├── shift.py
│   ├── preference.py
│   ├── schedule.py
│   ├── attendance.py
│   └── ...
├── schemas/                # Pydantic 模型(请求/响应)
│   ├── __init__.py
│   ├── user.py
│   ├── schedule.py
│   └── ...
├── middleware/             # 中间件
│   ├── auth.py             # JWT 验证
│   ├── error_handler.py    # 错误处理
│   └── logging.py          # 日志记录
├── utils/                  # 工具函数
│   ├── jwt.py
│   ├── password.py
│   └── ...
└── tests/                  # 测试
    ├── unit/
    ├── integration/
    └── fixtures/
```

### Controller Template

```python
# routes/schedule.py
from fastapi import APIRouter, Depends, Query
from typing import List, Optional
from datetime import date

from ..middleware.auth import get_current_user, require_admin
from ..services.schedule_service import ScheduleService
from ..schemas.schedule import (
    ScheduleResponse,
    ScheduleGenerateRequest,
    SwapShiftRequest
)
from ..models.user import User

router = APIRouter(prefix="/schedule", tags=["Schedule"])

@router.get("", response_model=List[ScheduleResponse])
async def get_schedules(
    start_date: date = Query(...),
    end_date: date = Query(...),
    user_ids: Optional[str] = Query(None),
    group_ids: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    schedule_service: ScheduleService = Depends()
):
    """获取排班表"""
    user_id_list = user_ids.split(',') if user_ids else None
    group_id_list = group_ids.split(',') if group_ids else None
    
    schedules = await schedule_service.get_schedules(
        start_date=start_date,
        end_date=end_date,
        user_ids=user_id_list,
        group_ids=group_id_list,
        current_user=current_user
    )
    return schedules

@router.post("/admin/generate", status_code=201)
async def generate_schedule(
    request: ScheduleGenerateRequest,
    current_user: User = Depends(require_admin),
    schedule_service: ScheduleService = Depends()
):
    """生成排班表(管理员)"""
    await schedule_service.generate_schedule(request, current_user)
    return {"message": "排班表生成成功"}

@router.post("/admin/swap")
async def swap_shifts(
    request: SwapShiftRequest,
    current_user: User = Depends(require_admin),
    schedule_service: ScheduleService = Depends()
):
    """交换班次(管理员)"""
    await schedule_service.swap_shifts(
        schedule_id_1=request.schedule_id_1,
        schedule_id_2=request.schedule_id_2,
        admin_user=current_user
    )
    return {"message": "班次交换成功"}
```

## 11.2 Database Architecture

### Schema Design

数据库设计已在第 9 节详细定义,核心设计原则:

- **规范化:** 遵循第三范式,减少数据冗余
- **外键约束:** 确保引用完整性
- **索引优化:** 为常用查询添加复合索引
- **UUID 主键:** 使用 CHAR(36) 存储 UUID,便于分布式和客户端生成

### Data Access Layer (Repository Pattern)

```python
# repositories/base_repository.py
from typing import Generic, TypeVar, Type, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete
from uuid import uuid4

ModelType = TypeVar("ModelType")

class BaseRepository(Generic[ModelType]):
    def __init__(self, model: Type[ModelType], session: AsyncSession):
        self.model = model
        self.session = session
    
    async def get_by_id(self, id: str) -> Optional[ModelType]:
        result = await self.session.execute(
            select(self.model).where(self.model.id == id)
        )
        return result.scalar_one_or_none()
    
    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100
    ) -> List[ModelType]:
        result = await self.session.execute(
            select(self.model).offset(skip).limit(limit)
        )
        return result.scalars().all()
    
    async def create(self, **kwargs) -> ModelType:
        instance = self.model(id=str(uuid4()), **kwargs)
        self.session.add(instance)
        await self.session.flush()
        return instance
    
    async def update(self, id: str, **kwargs) -> Optional[ModelType]:
        await self.session.execute(
            update(self.model).where(self.model.id == id).values(**kwargs)
        )
        return await self.get_by_id(id)
    
    async def delete(self, id: str) -> bool:
        result = await self.session.execute(
            delete(self.model).where(self.model.id == id)
        )
        return result.rowcount > 0

# repositories/schedule_repository.py
from datetime import date
from typing import List, Optional
from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import AsyncSession

from ..models.schedule import Schedule
from .base_repository import BaseRepository

class ScheduleRepository(BaseRepository[Schedule]):
    def __init__(self, session: AsyncSession):
        super().__init__(Schedule, session)
    
    async def get_by_date_range(
        self,
        start_date: date,
        end_date: date,
        user_ids: Optional[List[str]] = None,
        group_ids: Optional[List[str]] = None
    ) -> List[Schedule]:
        """按日期范围查询排班"""
        query = select(Schedule).where(
            and_(
                Schedule.date >= start_date,
                Schedule.date <= end_date
            )
        )
        
        if user_ids:
            query = query.where(Schedule.user_id.in_(user_ids))
        
        if group_ids:
            query = query.where(Schedule.group_id.in_(group_ids))
        
        result = await self.session.execute(query)
        return result.scalars().all()
    
    async def get_user_schedule_on_date(
        self,
        user_id: str,
        date: date
    ) -> Optional[Schedule]:
        """获取用户某天的排班"""
        result = await self.session.execute(
            select(Schedule).where(
                and_(
                    Schedule.user_id == user_id,
                    Schedule.date == date
                )
            )
        )
        return result.scalar_one_or_none()
```

## 11.3 Authentication and Authorization

### Auth Flow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant AuthService
    participant DB
    
    Client->>API: POST /auth/login<br/>{username, password}
    API->>AuthService: authenticate()
    AuthService->>DB: 查询用户
    DB-->>AuthService: User + password_hash
    AuthService->>AuthService: 验证 bcrypt 哈希
    alt 验证成功
        AuthService->>AuthService: 生成 JWT Token<br/>(payload: user_id, role)
        AuthService-->>API: {user, access_token}
        API-->>Client: 200 OK + Token
        Client->>Client: 存储 Token
        
        Note over Client,API: 后续请求
        Client->>API: GET /schedule<br/>Authorization: Bearer TOKEN
        API->>AuthService: 验证 Token
        AuthService->>AuthService: 解析 JWT, 检查过期
        AuthService-->>API: User 对象
        API->>API: 处理请求
        API-->>Client: 200 OK + Data
    else 验证失败
        AuthService-->>API: AuthenticationError
        API-->>Client: 401 Unauthorized
    end
```

### Middleware/Guards

```python
# middleware/auth.py
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from datetime import datetime, timedelta
from typing import Optional

from ..config.settings import settings
from ..repositories.user_repository import UserRepository
from ..models.user import User, UserRole
from ..config.database import get_session

security = HTTPBearer()

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """生成 JWT Token"""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(hours=24)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(
        to_encode,
        settings.JWT_SECRET_KEY,
        algorithm=settings.JWT_ALGORITHM
    )
    return encoded_jwt

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    session = Depends(get_session)
) -> User:
    """从 JWT Token 获取当前用户"""
    token = credentials.credentials
    
    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM]
        )
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="无效的认证凭据"
            )
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="无效的认证凭据"
        )
    
    user_repo = UserRepository(session)
    user = await user_repo.get_by_id(user_id)
    
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户不存在或已被禁用"
        )
    
    return user

async def require_admin(
    current_user: User = Depends(get_current_user)
) -> User:
    """要求管理员权限"""
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="需要管理员权限"
        )
    return current_user
```

---

# 18. Error Handling Strategy

## 18.1 Error Flow

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant API as FastAPI
    participant Svc as Service Layer
    participant DB as Database
    
    FE->>API: 请求 (可能触发错误)
    API->>Svc: 调用业务逻辑
    Svc->>DB: 数据库操作
    
    alt 数据库错误
        DB-->>Svc: DatabaseError
        Svc->>Svc: 捕获并转换为业务异常
        Svc-->>API: ServiceError
    else 业务逻辑错误
        Svc-->>API: ValidationError / BusinessError
    end
    
    API->>API: 错误处理中间件拦截
    API->>API: 转换为标准 ApiError 格式
    API->>API: 记录日志
    API-->>FE: 标准错误响应 (4xx/5xx + JSON)
    
    FE->>FE: Axios 拦截器处理
    FE->>FE: 显示用户友好错误提示
    FE-->>User: 错误 Toast/Modal
```

## 18.2 Error Response Format

所有错误响应遵循统一格式:

```typescript
interface ApiError {
  error: {
    code: string;           // 错误代码 (如 "VALIDATION_ERROR")
    message: string;        // 用户友好的错误消息
    details?: Record<string, any>;  // 详细信息 (如字段验证错误)
    timestamp: string;      // ISO 8601 时间戳
    request_id: string;     // 请求 ID (用于日志追踪)
  };
}
```

## 18.3 Frontend Error Handling

```typescript
// services/api.ts (Axios 响应拦截器)
apiClient.interceptors.response.use(
  (response) => response.data,
  (error: AxiosError<ApiErrorResponse>) => {
    if (error.response) {
      const { status, data } = error.response;
      
      // 401 - 自动登出
      if (status === 401) {
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject({
          code: 'AUTHENTICATION_ERROR',
          message: '登录已过期,请重新登录'
        });
      }
      
      // 403 - 权限不足
      if (status === 403) {
        return Promise.reject({
          code: 'AUTHORIZATION_ERROR',
          message: '您没有权限执行此操作'
        });
      }
      
      // 返回后端错误信息
      return Promise.reject({
        code: data?.error?.code || 'API_ERROR',
        message: data?.error?.message || '请求失败',
        details: data?.error?.details
      });
    }
    
    // 网络错误
    if (error.request) {
      return Promise.reject({
        code: 'NETWORK_ERROR',
        message: '网络连接失败,请检查网络设置'
      });
    }
    
    // 其他错误
    return Promise.reject({
      code: 'UNKNOWN_ERROR',
      message: '发生未知错误'
    });
  }
);

// 组件中使用
async function handleSubmit() {
  try {
    await scheduleService.generateSchedule(params);
    message.success('排班表生成成功');
  } catch (error: any) {
    message.error(error.message || '操作失败');
    
    // 特殊处理某些错误
    if (error.code === 'SCHEDULING_NO_SOLUTION') {
      Modal.error({
        title: '无法生成排班',
        content: '当前条件下无法满足所有约束,请调整满员规则或员工偏好'
      });
    }
  }
}
```

## 18.4 Backend Error Handling

```python
# middleware/error_handler.py
from fastapi import Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
import traceback
import uuid
from datetime import datetime

class CustomException(Exception):
    """自定义业务异常基类"""
    def __init__(self, code: str, message: str, status_code: int = 400, details=None):
        self.code = code
        self.message = message
        self.status_code = status_code
        self.details = details

class ValidationError(CustomException):
    """验证错误"""
    def __init__(self, message: str, details=None):
        super().__init__("VALIDATION_ERROR", message, 400, details)

class AuthenticationError(CustomException):
    """认证错误"""
    def __init__(self, message: str = "认证失败"):
        super().__init__("AUTHENTICATION_ERROR", message, 401)

class AuthorizationError(CustomException):
    """授权错误"""
    def __init__(self, message: str = "权限不足"):
        super().__init__("AUTHORIZATION_ERROR", message, 403)

class NotFoundError(CustomException):
    """资源不存在"""
    def __init__(self, resource: str):
        super().__init__("NOT_FOUND", f"{resource}不存在", 404)

class ConflictError(CustomException):
    """资源冲突"""
    def __init__(self, message: str):
        super().__init__("CONFLICT", message, 409)

async def custom_exception_handler(request: Request, exc: CustomException):
    """自定义异常处理器"""
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": exc.code,
                "message": exc.message,
                "details": exc.details,
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "request_id": str(uuid.uuid4())
            }
        }
    )

async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Pydantic 验证错误处理"""
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "请求参数验证失败",
                "details": exc.errors(),
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "request_id": str(uuid.uuid4())
            }
        }
    )

async def database_exception_handler(request: Request, exc: SQLAlchemyError):
    """数据库错误处理"""
    # 记录详细错误日志
    logger.error(f"Database error: {traceback.format_exc()}")
    
    if isinstance(exc, IntegrityError):
        return JSONResponse(
            status_code=status.HTTP_409_CONFLICT,
            content={
                "error": {
                    "code": "DATABASE_CONFLICT",
                    "message": "数据冲突,请检查输入",
                    "timestamp": datetime.utcnow().isoformat() + "Z",
                    "request_id": str(uuid.uuid4())
                }
            }
        )
    
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": {
                "code": "DATABASE_ERROR",
                "message": "数据库操作失败",
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "request_id": str(uuid.uuid4())
            }
        }
    )

async def general_exception_handler(request: Request, exc: Exception):
    """通用异常处理器"""
    # 记录详细错误日志
    logger.error(f"Unhandled exception: {traceback.format_exc()}")
    
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": {
                "code": "INTERNAL_ERROR",
                "message": "服务器内部错误",
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "request_id": str(uuid.uuid4())
            }
        }
    )

# 在 FastAPI app 中注册
from fastapi import FastAPI

app = FastAPI()

app.add_exception_handler(CustomException, custom_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(SQLAlchemyError, database_exception_handler)
app.add_exception_handler(Exception, general_exception_handler)
```

---

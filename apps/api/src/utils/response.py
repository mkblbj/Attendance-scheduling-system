"""
API 响应工具函数

提供统一的 API 响应格式，支持多语言。
"""

from typing import Any, Optional
from fastapi import Request
from pydantic import BaseModel

from ..i18n import translate


class ApiResponse(BaseModel):
    """API 响应模型"""
    
    success: bool
    message: str
    data: Optional[Any] = None
    code: Optional[int] = None


def success_response(
    request: Request,
    message: str = "操作成功",
    data: Optional[Any] = None,
    code: int = 200,
) -> ApiResponse:
    """
    返回成功响应
    
    Args:
        request: FastAPI Request 对象
        message: 消息键（中文）
        data: 响应数据
        code: 状态码
        
    Returns:
        ApiResponse 对象
        
    Example:
        >>> return success_response(request, "登录成功", data={"token": "xxx"})
    """
    language = getattr(request.state, "language", "zh-CN")
    translated_message = translate(message, language)
    
    return ApiResponse(
        success=True,
        message=translated_message,
        data=data,
        code=code,
    )


def error_response(
    request: Request,
    message: str = "操作失败",
    code: int = 400,
    data: Optional[Any] = None,
) -> ApiResponse:
    """
    返回错误响应
    
    Args:
        request: FastAPI Request 对象
        message: 错误消息键（中文）
        code: 错误码
        data: 附加数据
        
    Returns:
        ApiResponse 对象
        
    Example:
        >>> return error_response(request, "用户名或密码错误", code=401)
    """
    language = getattr(request.state, "language", "zh-CN")
    translated_message = translate(message, language)
    
    return ApiResponse(
        success=False,
        message=translated_message,
        data=data,
        code=code,
    )


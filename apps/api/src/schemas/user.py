"""User schemas for request/response validation."""
import re
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class UserRegisterRequest(BaseModel):
    """User registration request."""
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    full_name: str = Field(..., min_length=1, max_length=100)
    phone: str | None = Field(None, max_length=20)


class UserLoginRequest(BaseModel):
    """User login request."""
    username: str
    password: str


class UserResponse(BaseModel):
    """User response model."""
    model_config = ConfigDict(from_attributes=True)

    id: str
    username: str
    email: str
    role: str
    full_name: str
    phone: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime


class AuthResponse(BaseModel):
    """Authentication response with token."""
    user: UserResponse
    access_token: str
    token_type: str = "bearer"


# Admin User Management Schemas

class UserBase(BaseModel):
    """Base user schema with shared fields."""
    full_name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    phone: str | None = Field(None, max_length=20)
    role: str = Field(..., pattern="^(admin|staff)$")

    @field_validator('phone')
    @classmethod
    def validate_phone(cls, v: str | None) -> str | None:
        """Validate phone format."""
        if v is not None and v.strip():
            # Allow digits, +, -, and spaces
            if not re.match(r'^[0-9+\-\s]+$', v):
                raise ValueError('电话号码格式无效')
        return v


class UserCreate(UserBase):
    """Schema for creating a new user."""
    username: str = Field(..., min_length=3, max_length=50, pattern="^[a-zA-Z0-9_]+$")
    password: str = Field(..., min_length=8, max_length=128)

    @field_validator('password')
    @classmethod
    def validate_password_strength(cls, v: str) -> str:
        """Validate password strength."""
        if len(v) < 8:
            raise ValueError('密码至少需要8个字符')
        # Optional: Add more strength requirements
        return v


class UserUpdate(BaseModel):
    """Schema for updating user information (all fields optional)."""
    full_name: str | None = Field(None, min_length=1, max_length=100)
    email: EmailStr | None = None
    phone: str | None = Field(None, max_length=20)
    role: str | None = Field(None, pattern="^(admin|staff)$")
    password: str | None = Field(None, min_length=8, max_length=128)
    is_active: bool | None = None

    @field_validator('phone')
    @classmethod
    def validate_phone(cls, v: str | None) -> str | None:
        """Validate phone format."""
        if v is not None and v.strip():
            if not re.match(r'^[0-9+\-\s]+$', v):
                raise ValueError('电话号码格式无效')
        return v

    @field_validator('password')
    @classmethod
    def validate_password_strength(cls, v: str | None) -> str | None:
        """Validate password strength."""
        if v is not None and len(v) < 8:
            raise ValueError('密码至少需要8个字符')
        return v


class UserListResponse(BaseModel):
    """Schema for paginated user list response."""
    items: list[UserResponse]
    total: int
    page: int
    size: int
    pages: int


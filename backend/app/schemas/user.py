"""
Pydantic schemas for user-related API requests and responses.
"""
from datetime import datetime, date
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field, ConfigDict


class UserBase(BaseModel):
    """Base user schema."""
    username: str = Field(..., min_length=3, max_length=50, description="Username")
    phone: Optional[str] = Field(None, max_length=20, description="Phone number")
    email: Optional[EmailStr] = Field(None, description="Email address")


class UserCreate(UserBase):
    """User registration schema."""
    password: str = Field(..., min_length=8, max_length=128, description="Password")
    user_type: str = Field(..., description="User type: student, parent, teacher, admin")


class UserUpdate(BaseModel):
    """User update schema."""
    username: Optional[str] = Field(None, min_length=3, max_length=50)
    phone: Optional[str] = Field(None, max_length=20)
    email: Optional[EmailStr] = None


class UserLogin(BaseModel):
    """User login schema."""
    username: str = Field(..., description="Username or phone or email")
    password: str = Field(..., description="Password")
    device_info: Optional[dict] = Field(None, description="Device information")


class UserResponse(UserBase):
    """User response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_type: str
    status: str
    created_at: datetime
    last_login_at: Optional[datetime]


class UserProfileBase(BaseModel):
    """Base user profile schema."""
    real_name: Optional[str] = Field(None, max_length=100)
    avatar: Optional[str] = Field(None, max_length=500)
    gender: Optional[str] = Field(None, description="Gender: male, female, other")
    birthday: Optional[date] = None
    address: Optional[str] = Field(None, max_length=500)


class UserProfileCreate(UserProfileBase):
    """User profile creation schema."""
    grade: Optional[int] = Field(None, ge=1, le=15, description="Grade level")
    interests: Optional[List[str]] = Field(None, description="List of interests")


class UserProfileUpdate(UserProfileBase):
    """User profile update schema."""
    interests: Optional[List[str]] = None
    weak_subjects: Optional[List[str]] = None
    learning_level: Optional[str] = None


class UserProfileResponse(UserProfileBase):
    """User profile response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    grade: Optional[int] = None
    class_id: Optional[int] = None
    school_id: Optional[int] = None
    interests: Optional[List[str]] = None
    weak_subjects: Optional[List[str]] = None
    learning_level: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class Token(BaseModel):
    """Token response schema."""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int


class TokenPayload(BaseModel):
    """Token payload schema."""
    sub: int  # user_id
    exp: int
    type: Optional[str] = None


class DeviceBase(BaseModel):
    """Base device schema."""
    device_id: str = Field(..., max_length=100)
    device_type: str = Field(..., max_length=20, description="Device type: phone, tablet, pc, tv")
    os_type: Optional[str] = Field(None, max_length=50)
    os_version: Optional[str] = Field(None, max_length=50)
    app_version: Optional[str] = Field(None, max_length=50)
    device_name: Optional[str] = Field(None, max_length=100)


class DeviceCreate(DeviceBase):
    """Device creation schema."""
    push_token: Optional[str] = Field(None, max_length=500)


class DeviceResponse(DeviceBase):
    """Device response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    is_trusted: bool
    last_login_time: datetime
    status: str
    created_at: datetime


class UserRelationBase(BaseModel):
    """Base user relation schema."""
    related_user_id: int
    relation_type: str = Field(..., description="Relation type: parent_child, teacher_student, parent_teacher")
    relationship: Optional[str] = Field(None, description="Relationship: father, mother, grandfather, etc.")


class UserRelationCreate(UserRelationBase):
    """User relation creation schema."""


class UserRelationResponse(UserRelationBase):
    """User relation response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    status: str
    created_at: datetime
    confirmed_at: Optional[datetime]


class SchoolBase(BaseModel):
    """Base school schema."""
    name: str = Field(..., max_length=200)
    code: Optional[str] = Field(None, max_length=50)
    type: Optional[str] = Field(None, max_length=50)
    province: Optional[str] = Field(None, max_length=50)
    city: Optional[str] = Field(None, max_length=50)
    district: Optional[str] = Field(None, max_length=50)
    address: Optional[str] = Field(None, max_length=500)
    phone: Optional[str] = Field(None, max_length=20)
    email: Optional[EmailStr] = None
    website: Optional[str] = Field(None, max_length=200)
    description: Optional[str] = None
    logo: Optional[str] = Field(None, max_length=500)


class SchoolCreate(SchoolBase):
    """School creation schema."""


class SchoolUpdate(BaseModel):
    """School update schema."""
    name: Optional[str] = Field(None, max_length=200)
    type: Optional[str] = None
    province: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    description: Optional[str] = None
    logo: Optional[str] = None


class SchoolResponse(SchoolBase):
    """School response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: str
    created_at: datetime
    updated_at: datetime


class ClassBase(BaseModel):
    """Base class schema."""
    name: str = Field(..., max_length=100)
    code: Optional[str] = Field(None, max_length=50)
    school_id: int
    grade: int = Field(..., ge=1, le=15)
    academic_year: Optional[str] = Field(None, max_length=20)
    max_students: int = Field(default=50, ge=1, le=100)
    description: Optional[str] = None


class ClassCreate(ClassBase):
    """Class creation schema."""
    homeroom_teacher_id: Optional[int] = None


class ClassUpdate(BaseModel):
    """Class update schema."""
    name: Optional[str] = Field(None, max_length=100)
    grade: Optional[int] = Field(None, ge=1, le=15)
    academic_year: Optional[str] = None
    max_students: Optional[int] = Field(None, ge=1, le=100)
    description: Optional[str] = None
    homeroom_teacher_id: Optional[int] = None


class ClassResponse(ClassBase):
    """Class response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    homeroom_teacher_id: Optional[int] = None
    current_students: int
    status: str
    created_at: datetime
    updated_at: datetime


# Pagination schemas
class PaginatedResponse(BaseModel):
    """Generic paginated response schema."""
    total: int
    page: int
    page_size: int
    pages: int
    data: List

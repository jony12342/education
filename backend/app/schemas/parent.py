"""
Pydantic schemas for parent-related API requests and responses.
"""
from datetime import datetime, timedelta
from typing import Optional, List
from pydantic import BaseModel, Field, ConfigDict


class ChildProfileBase(BaseModel):
    """Base child profile schema."""
    real_name: str = Field(..., min_length=1, max_length=100)
    grade: Optional[int] = Field(None, ge=1, le=15)
    class_id: Optional[int] = Field(None, ge=1)
    school_id: Optional[int] = Field(None)
    birthday: Optional[datetime] = None
    gender: Optional[str] = Field(None, description="Gender: male, female, other")
    interests: Optional[List[str]] = None
    weak_subjects: Optional[List[str]] = None


class ChildCreate(ChildProfileBase):
    """Child creation schema."""
    avatar: Optional[str] = Field(None, max_length=500)
    relationship: Optional[str] = Field(None, description="Relationship: father, mother, grandfather, guardian")


class ChildUpdate(BaseModel):
    """Child update schema."""
    real_name: Optional[str] = Field(None, min_length=1, max_length=100)
    grade: Optional[int] = Field(None, ge=1, le=15)
    interests: Optional[List[str]] = None
    weak_subjects: Optional[List[str]] = None
    avatar: Optional[str] = Field(None, max_length=500)


class ChildProfileResponse(ChildProfileBase):
    """Child profile response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    avatar: Optional[str] = None
    relationship: Optional[str] = None
    interests: Optional[List[str]] = None
    weak_subjects: Optional[List[str]] = None
    created_at: datetime


class TimeLimitBase(BaseModel):
    """Base time limit schema."""
    daily_minutes: int = Field(..., ge=0, le=1440, description="Daily usage limit in minutes")
    weekdays_only: bool = Field(False, description="Only allow usage on weekdays")
    start_time: Optional[str] = Field(None, pattern="^([0-1]?[0-9]|2[0-3][0-5]):([0-5][0-9])$", description="HH:MM format")
    end_time: Optional[str] = Field(None, pattern="^([0-1]?[0-9]|2[0-3][0-5]):([0-5][0-9])$", description="HH:MM format")
    allowed_apps: Optional[List[str]] = Field(None, description="Allowed app types")


class TimeLimitCreate(TimeLimitBase):
    """Time limit creation schema."""
    applies_to: Optional[List[int]] = Field(None, description="Child user IDs this limit applies to")


class TimeLimitUpdate(BaseModel):
    """Time limit update schema."""
    daily_minutes: Optional[int] = Field(None, ge=0, le=1440)
    weekdays_only: Optional[bool] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    allowed_apps: Optional[List[str]] = None


class TimeLimitResponse(TimeLimitBase):
    """Time limit response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int  # Parent user ID
    applies_to: Optional[List[int]] = None
    created_at: datetime
    updated_at: datetime


class LearningReportRequest(BaseModel):
    """Learning report request schema."""
    child_id: int = Field(..., description="Child user ID")
    report_type: str = Field(..., description="Report type: daily, weekly, monthly")
    start_date: datetime = Field(..., description="Report start date")
    end_date: Optional[datetime] = Field(None, description="Report end date")


class LearningReportResponse(BaseModel):
    """Learning report response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    parent_id: int
    child_id: int
    report_type: str
    start_date: datetime
    end_date: Optional[datetime] = None

    # Statistics
    total_study_minutes: int = 0
    total_exercises: int = 0
    total_correct_rate: float = 0.0
    completed_lessons: int = 0
    active_days: int = 0

    # Subject breakdown
    subject_stats: List[dict] = Field(default_factory=list, description="Subject-wise statistics")

    # Recommendations
    suggestions: List[str] = Field(default_factory=list, description="Learning suggestions")

    # Report generation time
    generated_at: datetime


class StudyGoalCreate(BaseModel):
    """Study goal creation schema."""
    child_id: int = Field(..., description="Child user ID")
    subject: str = Field(..., max_length=50)
    target_score: Optional[int] = Field(None, ge=0, le=100, description="Target score")
    target_minutes: Optional[int] = Field(None, ge=0, description="Target study minutes")
    deadline: Optional[datetime] = Field(None, description="Goal deadline")


class StudyGoalResponse(BaseModel):
    """Study goal response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    child_id: int
    subject: str
    target_score: Optional[int] = None
    target_minutes: Optional[int] = None
    current_progress: float = Field(0.0, ge=0, le=100, description="Progress percentage")
    status: str = Field(..., description="Status: active, completed, cancelled")
    created_at: datetime


class NotificationSettings(BaseModel):
    """Notification settings schema."""
    enable_push: bool = True
    enable_email: bool = True
    enable_sms: bool = False
    study_reminder: bool = True
    homework_reminder: bool = True
    achievement_reminder: bool = True


class NotificationSettingsUpdate(BaseModel):
    """Notification settings update schema."""
    enable_push: Optional[bool] = None
    enable_email: Optional[bool] = None
    enable_sms: Optional[bool] = None
    study_reminder: Optional[bool] = None
    homework_reminder: Optional[bool] = None
    achievement_reminder: Optional[bool] = None


class NotificationSettingsResponse(NotificationSettings):
    """Notification settings response schema."""
    model_config = ConfigDict(from_attributes=True)

    parent_id: int
    child_user_id: Optional[int] = None
    created_at: datetime
    updated_at: datetime

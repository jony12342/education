"""
Pydantic schemas for content-related API requests and responses.
"""
from datetime import datetime
from typing import Optional, List
from decimal import Decimal
from pydantic import BaseModel, Field, ConfigDict


class ContentBase(BaseModel):
    """Base content schema."""
    title: str = Field(..., min_length=1, max_length=200)
    subtitle: Optional[str] = Field(None, max_length=200)
    description: Optional[str] = None
    content_type: str = Field(..., description="Content type: course, video, audio, text, game, book, question")
    subject: str = Field(..., max_length=50)
    grade: Optional[int] = Field(None, ge=1, le=15)
    chapter: Optional[str] = Field(None, max_length=100)
    knowledge_points: Optional[List[str]] = None
    difficulty: str = Field("basic", description="Difficulty: basic, intermediate, advanced")
    duration: Optional[int] = Field(None, gt=0, description="Duration in minutes")
    thumbnail: Optional[str] = Field(None, max_length=500)
    preview_url: Optional[str] = Field(None, max_length=500)
    tags: Optional[List[str]] = None


class ContentCreate(ContentBase):
    """Content creation schema."""
    content_url: Optional[str] = Field(None, max_length=500)


class ContentUpdate(BaseModel):
    """Content update schema."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    subtitle: Optional[str] = Field(None, max_length=200)
    description: Optional[str] = None
    difficulty: Optional[str] = None
    duration: Optional[int] = Field(None, gt=0)
    thumbnail: Optional[str] = Field(None, max_length=500)
    content_url: Optional[str] = Field(None, max_length=500)
    tags: Optional[List[str]] = None


class ContentResponse(ContentBase):
    """Content response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: str
    author_id: Optional[int] = None
    author_name: Optional[str] = None
    publisher: Optional[str] = None
    created_at: datetime
    published_at: Optional[datetime] = None
    updated_at: datetime
    view_count: int
    like_count: int
    favorite_count: int
    share_count: int
    rating: float
    rating_count: int


class CourseBase(BaseModel):
    """Base course schema."""
    course_type: str = Field("video", description="Course type: video, live, mixed")
    total_lessons: int = Field(0, ge=0)
    teachers: Optional[List[str]] = None
    prerequisites: Optional[List[str]] = None
    learning_objectives: Optional[List[str]] = None
    target_audience: Optional[str] = Field(None, max_length=200)
    course_features: Optional[List[str]] = None
    course_materials: Optional[List[str]] = None


class CourseCreate(ContentBase, CourseBase):
    """Course creation schema."""
    is_free: bool = False
    original_price: Optional[Decimal] = Field(None, ge=0)
    current_price: Optional[Decimal] = Field(None, ge=0)
    validity_days: Optional[int] = Field(None, gt=0)
    certificate: bool = False


class CourseUpdate(BaseModel):
    """Course update schema."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    subtitle: Optional[str] = Field(None, max_length=200)
    description: Optional[str] = None
    is_free: Optional[bool] = None
    original_price: Optional[Decimal] = Field(None, ge=0)
    current_price: Optional[Decimal] = Field(None, ge=0)
    validity_days: Optional[int] = Field(None, gt=0)


class CourseResponse(ContentBase, CourseBase):
    """Course response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    content_id: int
    completed_lessons: int
    enrollment_count: int
    completion_rate: float
    created_at: datetime
    updated_at: datetime


class LessonBase(BaseModel):
    """Base lesson schema."""
    title: str = Field(..., min_length=1, max_length=200)
    lesson_type: str = Field(..., description="Lesson type: video, text, quiz, interactive")
    duration: int = Field(..., gt=0, description="Duration in minutes")
    order: int = Field(0, ge=0)
    is_preview: bool = False
    is_free: bool = False
    resources: Optional[List[str]] = None


class LessonCreate(LessonBase):
    """Lesson creation schema."""
    content_id: int = Field(..., description="Associated content ID")


class LessonUpdate(BaseModel):
    """Lesson update schema."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    duration: Optional[int] = Field(None, gt=0)
    order: Optional[int] = Field(None, ge=0)
    is_preview: Optional[bool] = None
    is_free: Optional[bool] = None


class LessonResponse(LessonBase):
    """Lesson response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    course_id: int
    content_id: int
    is_completed: bool
    completed_at: Optional[datetime] = None
    user_progress: float
    created_at: datetime


class QuestionBase(BaseModel):
    """Base question schema."""
    question_type: str = Field(..., description="Type: single_choice, multiple_choice, fill_blank, true_false, essay, matching")
    subject: str = Field(..., max_length=50)
    grade: Optional[int] = Field(None, ge=1, le=15)
    knowledge_point: Optional[str] = Field(None, max_length=100)
    difficulty: str = Field("basic", description="Difficulty: basic, intermediate, advanced")
    content: str = Field(..., description="Question stem")
    options: Optional[List[dict]] = None
    answer: dict = Field(..., description="Correct answer")
    analysis: Optional[str] = None
    solution: Optional[str] = None
    difficulty_score: int = Field(50, ge=0, le=100)
    source: Optional[str] = Field(None, max_length=100)
    year: Optional[int] = Field(None, ge=1990, le=2100)
    tags: Optional[List[str]] = None


class QuestionCreate(QuestionBase):
    """Question creation schema."""
    extend_data: Optional[dict] = None


class QuestionUpdate(BaseModel):
    """Question update schema."""
    content: Optional[str] = Field(None)
    options: Optional[List[dict]] = None
    answer: Optional[dict] = None
    analysis: Optional[str] = None
    solution: Optional[str] = None
    difficulty: Optional[str] = None
    difficulty_score: Optional[int] = Field(None, ge=0, le=100)


class QuestionResponse(QuestionBase):
    """Question response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    used_count: int
    correct_rate: float
    avg_time: Optional[int] = None
    created_at: datetime
    updated_at: datetime
    created_by: Optional[int] = None


class KnowledgePointBase(BaseModel):
    """Base knowledge point schema."""
    code: str = Field(..., min_length=1, max_length=50)
    name: str = Field(..., min_length=1, max_length=200)
    subject: str = Field(..., max_length=50)
    grade: Optional[int] = Field(None, ge=1, le=15)
    chapter: Optional[str] = Field(None, max_length=100)
    parent_id: Optional[int] = None
    level: int = Field(1, ge=1, le=10)
    description: Optional[str] = None
    importance: Optional[str] = Field(None, description="Importance: basic, core, expand")
    learning_hours: Optional[int] = Field(None, gt=0)
    related_points: Optional[List[int]] = None
    prerequisites: Optional[List[int]] = None


class KnowledgePointCreate(KnowledgePointBase):
    """Knowledge point creation schema."""
    question_ids: Optional[List[int]] = None
    resource_ids: Optional[List[int]] = None


class KnowledgePointUpdate(BaseModel):
    """Knowledge point update schema."""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    importance: Optional[str] = None
    learning_hours: Optional[int] = Field(None, gt=0)


class KnowledgePointResponse(KnowledgePointBase):
    """Knowledge point response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    difficulty: Optional[str] = None
    mastery_level: float
    last_learned_at: Optional[datetime] = None
    learn_frequency: int
    created_at: datetime
    updated_at: datetime


class ContentProgressResponse(BaseModel):
    """Content progress response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    content_id: int
    progress_percentage: float
    is_completed: bool
    completed_at: Optional[datetime]
    total_time_spent: int
    last_accessed_at: Optional[datetime]
    last_position: Optional[int] = None
    score: Optional[int]
    mastery_level: float
    attempt_count: int
    best_score: Optional[int]
    created_at: datetime


class UserFavoriteBase(BaseModel):
    """Base user favorite schema."""
    content_id: int
    folder: Optional[str] = Field(None, max_length=100)
    notes: Optional[str] = None
    tags: Optional[List[str]] = None


class UserFavoriteCreate(UserFavoriteBase):
    """User favorite creation schema."""


class UserFavoriteResponse(UserFavoriteBase):
    """User favorite response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    created_at: datetime

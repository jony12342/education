"""
Pydantic schemas for teacher-related API requests and responses.
"""
from datetime import datetime
from typing import Optional, List, Dict
from pydantic import BaseModel, Field, ConfigDict


class HomeworkCreate(BaseModel):
    """Homework creation schema."""
    class_id: int = Field(..., ge=1, description="Target class ID")
    title: str = Field(..., min_length=1, max_length=200, description="Homework title")
    description: Optional[str] = Field(None, max_length=2000, description="Assignment description")
    subject: str = Field(..., max_length=50, description="Subject")
    grade: int = Field(..., ge=1, le=15, description="Grade level")
    question_ids: List[int] = Field(..., min_length=1, description="List of question IDs")
    assigned_at: datetime = Field(..., description="Assignment date")
    deadline: datetime = Field(..., description="Assignment deadline")
    total_score: int = Field(..., ge=0, description="Total points for this homework")
    pass_score: Optional[int] = Field(None, ge=0, description="Passing score")
    weight: Optional[float] = Field(None, ge=0, le=1, description="Homework weight in grade calculation")
    ai_graded: bool = Field(False, description="Enable AI auto-grading")
    auto_release: bool = Field(False, description="Auto-release grades when graded")
    attachments: Optional[List[str]] = Field(None, description="List of attachment URLs")


class HomeworkUpdate(BaseModel):
    """Homework update schema."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    deadline: Optional[datetime] = None
    total_score: Optional[int] = Field(None, ge=0)
    pass_score: Optional[int] = Field(None, ge=0)
    weight: Optional[float] = Field(None, ge=0, le=1)
    ai_graded: Optional[bool] = None
    auto_release: Optional[bool] = None
    attachments: Optional[List[str]] = None
    status: Optional[str] = Field(None, pattern="^(active|closed|archived)$")


class HomeworkResponse(BaseModel):
    """Homework response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    teacher_id: int
    class_id: int
    title: str
    description: Optional[str] = None
    subject: str
    grade: int
    question_count: int
    questions: List[int] = []
    assigned_at: datetime
    deadline: datetime
    total_score: int
    pass_score: Optional[int] = None
    weight: Optional[float] = None
    ai_graded: bool
    auto_release: bool
    attachments: Optional[List[str]] = None
    status: str
    created_at: datetime
    updated_at: Optional[datetime] = None


class GradeSubmissionsRequest(BaseModel):
    """Batch grade submissions request schema."""
    scores: Dict[int, int] = Field(..., description="Mapping student_id to score")
    feedback: Optional[Dict[int, str]] = Field(None, description="Mapping student_id to feedback text")


class ClassStatsResponse(BaseModel):
    """Class statistics response schema."""
    total_students: int = Field(..., description="Total number of students")
    active_students: int = Field(..., description="Active students in last 7 days")
    total_homework: int = Field(..., description="Total homework assignments")
    submitted_homework: int = Field(..., description="Total homework submissions")
    total_exercises: int = Field(..., description="Total exercise records")
    average_correct_rate: float = Field(..., description="Average correct rate percentage")


class StudentProgressResponse(BaseModel):
    """Student progress response schema."""
    student_id: int
    subject: str
    total_exercises: int = 0
    avg_accuracy: float = 0.0
    wrong_questions: int = 0
    completed_homework: int = 0
    avg_homework_score: float = 0.0
    lessons_completed: int = 0
    total_study_minutes: int = 0
    last_updated: datetime


class AnnouncementCreate(BaseModel):
    """Announcement creation schema."""
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1, max_length=5000)
    target_type: str = Field("all", pattern="^(all|class|grade)$", description="Target audience type")
    target_grades: Optional[List[int]] = Field(None, description="Target grade IDs")
    priority: str = Field("normal", pattern="^(normal|important|urgent)$", description="Priority level")
    attachments: Optional[List[str]] = Field(None, description="Attachment URLs")


class AnnouncementUpdate(BaseModel):
    """Announcement update schema."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = Field(None, min_length=1, max_length=5000)
    priority: Optional[str] = Field(None, pattern="^(normal|important|urgent)$")
    is_pinned: Optional[bool] = None


class AnnouncementResponse(BaseModel):
    """Announcement response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    teacher_id: int
    title: str
    content: str
    target_type: str
    target_grades: Optional[List[int]] = None
    priority: str
    is_pinned: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

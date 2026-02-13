"""
Pydantic schemas for learning-related API requests and responses.
"""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, ConfigDict


class ExerciseRecordBase(BaseModel):
    """Base exercise record schema."""
    exercise_type: str = Field(..., description="Type: practice, test, quiz, homework")
    subject: str = Field(..., max_length=50)
    grade: Optional[int] = Field(None, ge=1, le=15)
    questions: List[int] = Field(..., min_length=1, description="List of question IDs")
    time_limit: Optional[int] = Field(None, gt=0, description="Time limit in seconds")


class ExerciseRecordCreate(ExerciseRecordBase):
    """Exercise record creation schema."""
    answers: dict = Field(..., description="User answers {question_id: answer}")
    source: Optional[str] = Field(None, max_length=50, description="Source: daily_practice, homework, test")


class ExerciseRecordResponse(ExerciseRecordBase):
    """Exercise record response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    total_score: int
    max_score: int
    correct_count: int
    wrong_count: int
    unanswered_count: int
    answers: dict
    wrong_questions: Optional[List[int]] = None
    duration: int
    started_at: datetime
    finished_at: Optional[datetime] = None


class WrongQuestionBase(BaseModel):
    """Base wrong question schema."""
    question_id: int = Field(..., description="Question ID")
    user_answer: Optional[dict] = None
    wrong_reason: Optional[str] = Field(None, max_length=500, description="Error reason")
    error_type: Optional[str] = Field(None, max_length=50, description="Error type: concept_error, calculation_error, carelessness")
    source: Optional[str] = Field(None, max_length=50, description="Source: exercise, test, quiz")


class WrongQuestionCreate(WrongQuestionBase):
    """Wrong question creation schema."""
    question_snapshot: Optional[dict] = None


class WrongQuestionUpdate(BaseModel):
    """Wrong question update schema."""
    is_reviewed: Optional[bool] = None
    is_mastered: Optional[bool] = None


class WrongQuestionResponse(WrongQuestionBase):
    """Wrong question response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    correct_answer: dict
    created_at: datetime
    updated_at: datetime
    reviewed_at: Optional[datetime] = None
    review_count: int
    mastered_at: Optional[datetime] = None


class StudyPlanBase(BaseModel):
    """Base study plan schema."""
    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    subjects: List[dict] = Field(..., description="List of {subject: str, weight: float}")
    target_score: Optional[int] = Field(None, ge=0, le=100)
    daily_minutes: Optional[int] = Field(None, gt=0, description="Daily study minutes")
    weekly_days: Optional[List[int]] = Field(None, description="Study days [1-7]")
    priority: int = Field(0, ge=0, le=2, description="Priority: 0=low, 1=medium, 2=high")


class StudyPlanCreate(StudyPlanBase):
    """Study plan creation schema."""
    start_date: datetime = Field(..., description="Plan start date")
    end_date: datetime = Field(..., description="Plan end date")
    content_ids: List[int] = Field(..., min_length=1, description="List of content IDs to study")
    milestones: Optional[List[str]] = None


class StudyPlanUpdate(BaseModel):
    """Study plan update schema."""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    target_score: Optional[int] = Field(None, ge=0, le=100)
    daily_minutes: Optional[int] = Field(None, gt=0)
    priority: Optional[int] = Field(None, ge=0, le=2)
    status: Optional[str] = Field(None, description="Status: active, completed, paused, cancelled")


class StudyPlanResponse(StudyPlanBase):
    """Study plan response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    start_date: datetime
    end_date: datetime
    content_ids: List[int]
    milestones: Optional[List[str]] = None
    total_content: int
    completed_content: int
    progress_percentage: float
    status: str
    created_at: datetime
    updated_at: datetime


class HomeworkBase(BaseModel):
    """Base homework schema."""
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    subject: str = Field(..., max_length=50)
    grade: Optional[int] = Field(None, ge=1, le=15)
    question_count: int = Field(..., ge=1, description="Number of questions")
    questions: List[int] = Field(..., min_length=1, description="List of question IDs")
    assigned_at: datetime = Field(..., description="Assignment date")
    deadline: datetime = Field(..., description="Deadline date")
    total_score: int = Field(..., ge=0, description="Total score")
    pass_score: int = Field(..., ge=0, description="Passing score")
    weight: float = Field(1.0, ge=0.1, le=5.0, description="Weight in final score")


class HomeworkCreate(HomeworkBase):
    """Homework creation schema."""
    class_id: int = Field(..., description="Class ID")
    attachments: Optional[List[str]] = Field(None, description="List of attachment URLs")
    ai_graded: bool = True
    auto_release: bool = False


class HomeworkUpdate(BaseModel):
    """Homework update schema."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    deadline: Optional[datetime] = None
    status: Optional[str] = Field(None, description="Status: active, closed, archived")


class HomeworkResponse(HomeworkBase):
    """Homework response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    teacher_id: int
    class_id: int
    attachments: Optional[List[str]] = None
    ai_graded: bool
    auto_release: bool
    created_at: datetime
    updated_at: datetime


class HomeworkSubmissionBase(BaseModel):
    """Base homework submission schema."""
    homework_id: int = Field(..., description="Homework ID")
    answers: dict = Field(..., description="User answers {question_id: answer}")


class HomeworkSubmissionCreate(HomeworkSubmissionBase):
    """Homework submission creation schema."""
    attachments: Optional[List[str]] = Field(None, description="List of attachment URLs")
    time_spent: Optional[int] = Field(None, gt=0, description="Time spent in seconds")


class HomeworkSubmissionResponse(HomeworkSubmissionBase):
    """Homework submission response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    student_id: int
    attachments: Optional[List[str]] = None
    score: Optional[int] = None
    max_score: int
    correct_count: int
    wrong_count: int
    unanswered_count: int
    teacher_feedback: Optional[str] = None
    ai_feedback: Optional[dict] = None
    wrong_question_analysis: Optional[dict] = None
    status: str
    submitted_at: datetime
    graded_at: Optional[datetime] = None
    time_spent: Optional[int] = None
    is_late: bool
    late_minutes: Optional[int] = None


class NoteBase(BaseModel):
    """Base note schema."""
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., description="Note content")
    note_type: str = Field(..., description="Type: lesson_note, question_note, summary_note")
    folder: Optional[str] = Field(None, max_length=100, description="Folder name")
    tags: Optional[List[str]] = None


class NoteCreate(NoteBase):
    """Note creation schema."""
    content_type: Optional[str] = Field(None, max_length=50, description="Associated content type")
    content_id: Optional[int] = Field(None, description="Associated content ID")
    images: Optional[List[str]] = Field(None, description="List of image URLs")
    audio: Optional[str] = Field(None, max_length=500, description="Audio recording URL")
    is_shared: bool = False


class NoteUpdate(BaseModel):
    """Note update schema."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = None
    folder: Optional[str] = Field(None, max_length=100)
    tags: Optional[List[str]] = None
    is_shared: Optional[bool] = None


class NoteResponse(NoteBase):
    """Note response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    content_type: Optional[str] = None
    content_id: Optional[int] = None
    folder: Optional[str] = None
    tags: Optional[List[str]] = None
    images: Optional[List[str]] = None
    audio: Optional[str] = None
    is_shared: bool
    shared_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime


class AchievementBase(BaseModel):
    """Base achievement schema."""
    code: str = Field(..., min_length=1, max_length=50, description="Achievement code")
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None
    category: str = Field(..., max_length=50, description="Category: learning, practice, streak, social")
    level: str = Field("bronze", description="Level: bronze, silver, gold, platinum")


class AchievementCreate(AchievementBase):
    """Achievement creation schema."""
    icon: Optional[str] = Field(None, max_length=500, description="Icon URL")
    image: Optional[str] = Field(None, max_length=500, description="Image URL")
    criteria: Optional[dict] = None
    target_value: int = Field(..., ge=1, description="Target value to achieve")


class AchievementResponse(AchievementBase):
    """Achievement response schema."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    icon: Optional[str] = None
    image: Optional[str] = None
    criteria: Optional[dict] = None
    progress: float
    target_value: int
    is_achieved: bool
    achieved_at: Optional[datetime] = None
    points: int
    rewards: Optional[dict] = None
    display_order: int
    is_visible: bool
    created_at: datetime
    updated_at: datetime


class LearningStreakResponse(BaseModel):
    """Learning streak response schema."""
    model_config = ConfigDict(from_attributes=True)

    user_id: int
    current_streak: int
    last_activity_date: Optional[datetime] = None
    best_streak: int
    best_streak_start: Optional[datetime] = None
    best_streak_end: Optional[datetime] = None
    total_days: int
    total_minutes: int
    monthly_minutes: Optional[dict] = None

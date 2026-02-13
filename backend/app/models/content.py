"""
Content models for courses, lessons, questions, and knowledge points.
"""
from datetime import datetime, timedelta
from typing import Optional, List
from decimal import Decimal
from enum import Enum

from sqlalchemy import (
    Column, Integer, String, Boolean, DateTime, Text,
    ForeignKey, Enum as SQLEnum, JSON, Numeric, Float,
    Index, CheckConstraint
)
from sqlalchemy.orm import relationship

from app.core.database import Base


class ContentType(str, Enum):
    """Content type enumeration."""
    COURSE = "course"
    VIDEO = "video"
    AUDIO = "audio"
    TEXT = "text"
    GAME = "game"
    BOOK = "book"
    QUESTION = "question"
    INTERACTIVE = "interactive"


class DifficultyLevel(str, Enum):
    """Difficulty level enumeration."""
    BASIC = "basic"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"


class ContentStatus(str, Enum):
    """Content status enumeration."""
    DRAFT = "draft"
    PUBLISHED = "published"
    ARCHIVED = "archived"


class QuestionType(str, Enum):
    """Question type enumeration."""
    SINGLE_CHOICE = "single_choice"
    MULTIPLE_CHOICE = "multiple_choice"
    FILL_BLANK = "fill_blank"
    TRUE_FALSE = "true_false"
    ESSAY = "essay"
    MATCHING = "matching"
    SHORT_ANSWER = "short_answer"


class CourseType(str, Enum):
    """Course type enumeration."""
    VIDEO = "video"
    LIVE = "live"
    MIXED = "mixed"


class Content(Base):
    """
    Base content model.
    """
    __tablename__ = "contents"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(200), nullable=False)
    subtitle = Column(String(200), nullable=True)
    description = Column(Text, nullable=True)

    content_type = Column(SQLEnum(ContentType), nullable=False, index=True)
    subject = Column(String(50), nullable=False, index=True)
    grade = Column(Integer, nullable=True, index=True)
    chapter = Column(String(100), nullable=True)

    knowledge_points = Column(JSON, nullable=True)  # List of knowledge point tags
    difficulty = Column(SQLEnum(DifficultyLevel), nullable=False, default=DifficultyLevel.BASIC)
    duration = Column(Integer, nullable=True)  # Duration in minutes

    thumbnail = Column(String(500), nullable=True)
    preview_url = Column(String(500), nullable=True)
    content_url = Column(String(500), nullable=True)

    status = Column(SQLEnum(ContentStatus), nullable=False, default=ContentStatus.DRAFT)

    author_id = Column(Integer, nullable=True, index=True)
    author_name = Column(String(100), nullable=True)
    publisher = Column(String(100), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    published_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Statistics
    view_count = Column(Integer, default=0, nullable=False)
    like_count = Column(Integer, default=0, nullable=False)
    favorite_count = Column(Integer, default=0, nullable=False)
    share_count = Column(Integer, default=0, nullable=False)

    rating = Column(Float, default=0.0, nullable=False)
    rating_count = Column(Integer, default=0, nullable=False)

    tags = Column(JSON, nullable=True)  # List of tags
    meta_data = Column(JSON, nullable=True)

    # Relationships
    author = relationship("User", foreign_keys="author_id")

    __table_args__ = (
        Index("idx_content_subject_grade", "subject", "grade"),
        Index("idx_content_type_status", "content_type", "status"),
    )

    def __repr__(self):
        return f"<Content(id={self.id}, title={self.title}, type={self.content_type})>"


class Course(Base):
    """
    Course model containing multiple lessons.
    """
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    content_id = Column(Integer, nullable=False, unique=True, index=True)

    course_type = Column(SQLEnum(CourseType), nullable=False, default=CourseType.VIDEO)

    total_lessons = Column(Integer, default=0, nullable=False)
    completed_lessons = Column(Integer, default=0, nullable=False)

    teachers = Column(JSON, nullable=True)  # List of teacher names/IDs
    prerequisites = Column(JSON, nullable=True)  # List of prerequisite course IDs

    learning_objectives = Column(JSON, nullable=True)  # List of learning objectives
    target_audience = Column(String(200), nullable=True)
    course_features = Column(JSON, nullable=True)  # List of features
    course_materials = Column(JSON, nullable=True)  # List of material URLs

    # Pricing
    is_free = Column(Boolean, default=False, nullable=False)
    original_price = Column(Numeric(10, 2), nullable=True)
    current_price = Column(Numeric(10, 2), nullable=True)
    validity_days = Column(Integer, nullable=True)  # Course validity after purchase

    certificate = Column(Boolean, default=False, nullable=False)  # Whether certificate is provided

    enrollment_count = Column(Integer, default=0, nullable=False)
    completion_rate = Column(Float, default=0.0, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    content = relationship("Content", foreign_keys="content_id")
    lessons = relationship("Lesson", back_populates="course", lazy="dynamic")

    def __repr__(self):
        return f"<Course(id={self.id}, content_id={self.content_id})>"


class Lesson(Base):
    """
    Lesson model - individual lesson within a course.
    """
    __tablename__ = "lessons"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    course_id = Column(Integer, nullable=False, index=True)
    content_id = Column(Integer, nullable=False, index=True)

    title = Column(String(200), nullable=False)
    lesson_type = Column(String(50), nullable=False)  # video, text, quiz, interactive

    duration = Column(Integer, nullable=False)  # Duration in minutes
    order = Column(Integer, nullable=False, default=0)

    is_preview = Column(Boolean, default=False, nullable=False)
    is_free = Column(Boolean, default=False, nullable=False)

    resources = Column(JSON, nullable=True)  # List of resource URLs

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    course = relationship("Course", back_populates="lessons", foreign_keys="course_id")
    content = relationship("Content", foreign_keys="content_id")

    __table_args__ = (
        Index("idx_lesson_course_order", "course_id", "order"),
    )

    def __repr__(self):
        return f"<Lesson(id={self.id}, title={self.title}, course_id={self.course_id})>"


class Question(Base):
    """
    Question model for quizzes and exercises.
    """
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)

    question_type = Column(SQLEnum(QuestionType), nullable=False, index=True)
    subject = Column(String(50), nullable=False, index=True)
    grade = Column(Integer, nullable=True, index=True)

    knowledge_point = Column(String(100), nullable=True, index=True)
    difficulty = Column(SQLEnum(DifficultyLevel), nullable=False, default=DifficultyLevel.BASIC)

    # Question content
    content = Column(Text, nullable=False)  # Question stem
    options = Column(JSON, nullable=True)  # Options for multiple choice questions
    answer = Column(JSON, nullable=False)  # Correct answer
    analysis = Column(Text, nullable=True)  # Explanation
    solution = Column(Text, nullable=True)  # Solution steps

    difficulty_score = Column(Integer, default=50, nullable=False)  # 0-100

    source = Column(String(100), nullable=True)  # Source of the question
    year = Column(Integer, nullable=True)  # Year for exam questions

    # Statistics
    used_count = Column(Integer, default=0, nullable=False)
    correct_rate = Column(Float, default=0.0, nullable=False)
    avg_time = Column(Integer, nullable=True)  # Average time in seconds

    tags = Column(JSON, nullable=True)
    extend_data = Column(JSON, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    created_by = Column(Integer, nullable=True, index=True)

    # Relationships
    creator = relationship("User", foreign_keys="created_by")

    __table_args__ = (
        Index("idx_question_subject_grade", "subject", "grade"),
        Index("idx_question_knowledge", "knowledge_point", "difficulty"),
    )

    def __repr__(self):
        return f"<Question(id={self.id}, type={self.question_type}, subject={self.subject})>"


class QuestionBank(Base):
    """
    Question bank for organizing questions.
    """
    __tablename__ = "question_banks"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(200), nullable=False)
    code = Column(String(50), unique=True, nullable=True, index=True)

    description = Column(Text, nullable=True)
    subject = Column(String(50), nullable=False)
    grade = Column(Integer, nullable=True)

    question_count = Column(Integer, default=0, nullable=False)
    difficulty = Column(SQLEnum(DifficultyLevel), nullable=True)

    is_public = Column(Boolean, default=False, nullable=False)
    status = Column(String(20), default="active", nullable=False)

    created_by = Column(Integer, nullable=True, index=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    creator = relationship("User", foreign_keys="created_by")

    def __repr__(self):
        return f"<QuestionBank(id={self.id}, name={self.name})>"


class KnowledgePoint(Base):
    """
    Knowledge point model for curriculum structure.
    """
    __tablename__ = "knowledge_points"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    code = Column(String(50), unique=True, nullable=False, index=True)
    name = Column(String(200), nullable=False)

    subject = Column(String(50), nullable=False, index=True)
    grade = Column(Integer, nullable=True, index=True)
    chapter = Column(String(100), nullable=True)

    parent_id = Column(Integer, nullable=True, index=True)
    level = Column(Integer, nullable=False, default=1)  # Hierarchy level

    description = Column(Text, nullable=True)

    importance = Column(String(20), nullable=True)  # basic, core, expand
    difficulty = Column(SQLEnum(DifficultyLevel), nullable=True)

    learning_hours = Column(Integer, nullable=True)  # Suggested learning hours

    related_points = Column(JSON, nullable=True)  # Related knowledge point IDs
    question_ids = Column(JSON, nullable=True)  # Associated question IDs
    resource_ids = Column(JSON, nullable=True)  # Associated resource IDs

    prerequisites = Column(JSON, nullable=True)  # Prerequisite knowledge point IDs

    # Learning statistics
    mastery_level = Column(Float, default=0.0, nullable=False)  # Average mastery level (0-100)
    last_learned_at = Column(DateTime, nullable=True)
    learn_frequency = Column(Integer, default=0, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    parent = relationship("KnowledgePoint", remote_side=[id], foreign_keys="parent_id")
    children = relationship("KnowledgePoint", remote_side=[parent_id], foreign_keys="parent_id")

    __table_args__ = (
        Index("idx_kp_subject_grade", "subject", "grade"),
        Index("idx_kp_parent", "parent_id", "level"),
    )

    def __repr__(self):
        return f"<KnowledgePoint(id={self.id}, code={self.code}, name={self.name})>"


class ContentProgress(Base):
    """
    User progress tracking for content.
    """
    __tablename__ = "content_progress"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=False, index=True)
    content_id = Column(Integer, nullable=False, index=True)

    # Progress
    progress_percentage = Column(Float, default=0.0, nullable=False)  # 0-100
    is_completed = Column(Boolean, default=False, nullable=False)
    completed_at = Column(DateTime, nullable=True)

    # Time tracking
    total_time_spent = Column(Integer, default=0, nullable=False)  # In seconds
    last_accessed_at = Column(DateTime, nullable=True)
    last_position = Column(Integer, nullable=True)  # Last position in video/audio

    # Score and mastery
    score = Column(Integer, nullable=True)  # Score achieved (0-100)
    mastery_level = Column(Float, default=0.0, nullable=False)  # Mastery level (0-100)

    # Attempts
    attempt_count = Column(Integer, default=0, nullable=False)
    best_score = Column(Integer, nullable=True)

    notes = Column(Text, nullable=True)
    meta_data = Column(JSON, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", foreign_keys="user_id")
    content = relationship("Content", foreign_keys="content_id")

    __table_args__ = (
        Index("idx_progress_user_content", "user_id", "content_id", unique=True),
        Index("idx_progress_user", "user_id"),
    )

    def __repr__(self):
        return f"<ContentProgress(user_id={self.user_id}, content_id={self.content_id}, progress={self.progress_percentage})>"


class UserFavorite(Base):
    """
    User favorites/bookmarks.
    """
    __tablename__ = "user_favorites"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=False, index=True)
    content_id = Column(Integer, nullable=False, index=True)

    folder = Column(String(100), nullable=True)  # Favorite folder/collection

    notes = Column(Text, nullable=True)
    tags = Column(JSON, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", foreign_keys="user_id")
    content = relationship("Content", foreign_keys="content_id")

    __table_args__ = (
        Index("idx_favorite_user_content", "user_id", "content_id", unique=True),
    )

    def __repr__(self):
        return f"<UserFavorite(user_id={self.user_id}, content_id={self.content_id})>"
